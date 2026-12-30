from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.db.models import Count, Sum
from django.utils import timezone

from expenses.models import Expense

from .emails import EmailUnavailable, send_email
from .models import Connection, ReportDelivery


def last_month():
    return (timezone.localdate().replace(day=1) - timedelta(days=1)).replace(day=1)


def build_report(owner, month):
    def expenses_in(start):
        end = (start + timedelta(days=32)).replace(day=1)
        return Expense.objects.filter(user=owner, date__gte=start, date__lt=end)

    expenses = expenses_in(month)
    totals = expenses.aggregate(total=Sum('amount'), count=Count('id'))
    total = totals['total'] or Decimal(0)
    month_before = (month - timedelta(days=1)).replace(day=1)
    previous = expenses_in(month_before).aggregate(total=Sum('amount'))['total'] or Decimal(0)
    categories = expenses.values('category__name').annotate(amount=Sum('amount')).order_by('-amount')
    return {
        'month': month,
        'month_before': month_before,
        'total': total,
        'count': totals['count'],
        'previous': previous,
        'difference': abs(total - previous),
        'is_more': total > previous,
        'categories': [
            {'name': c['category__name'] or 'Other', 'amount': c['amount'], 'share': round(c['amount'] / total * 100)}
            for c in categories
        ],
    }


def send_report(owner, email, month, connection=None):
    """Without a connection, the report goes to the owner."""
    report = build_report(owner, month)
    subject = f'Expense report for {month:%B %Y}' + (f' from {owner.email}' if connection else '')
    send_email(email, subject, 'report', {
        'subject': subject,
        **report,
        'owner_email': owner.email if connection else None,
        'app_link': settings.FRONTEND_URL,
        'stop_link': connection.link if connection else f'{settings.FRONTEND_URL}/sharing',
    })


def recipients(owner):
    """Pairs of an email address and the connection it comes from."""
    if owner.is_premium and owner.monthly_report:
        yield owner.email, None
    for connection in Connection.objects.active().owned_by(owner).select_related('created_by', 'invited_user'):
        yield connection.viewer_email, connection


def send_monthly_report(owner, month):
    """Sends the report to everyone who has not had it yet. Returns (sent, failed)."""
    if not build_report(owner, month)['count']:
        return 0, 0
    sent = failed = 0
    for email, connection in recipients(owner):
        try:
            with transaction.atomic():
                _, is_new = ReportDelivery.objects.get_or_create(owner=owner, email=email.lower(), month=month)
                if not is_new:
                    continue
                send_report(owner, email, month, connection)
            sent += 1
        except EmailUnavailable:
            failed += 1 # Not marked as sent, so the next run tries again
    return sent, failed
