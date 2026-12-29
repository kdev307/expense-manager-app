from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from django.utils import timezone

from expenses.models import Expense


def add_statistics(request, context):
    """Adds the figures shown on the admin overview page."""
    User = get_user_model()
    month_start = timezone.localdate().replace(day=1)
    this_month = Expense.objects.filter(date__gte=month_start)
    totals = this_month.aggregate(amount=Sum('amount'), count=Count('id'), users=Count('user', distinct=True))

    context['statistics'] = [
        {'label': 'Users', 'value': f'{User.objects.count():,}', 'note': f"{User.objects.filter(date_joined__date__gte=month_start).count():,} joined this month"},
        {'label': 'Spent this month', 'value': f"₹{totals['amount'] or 0:,.2f}", 'note': f"{totals['count']:,} expenses"},
        {'label': 'Active this month', 'value': f"{totals['users']:,}", 'note': 'users who added an expense'},
    ]
    context['recent_expenses'] = {
        'headers': ['Title', 'User', 'Category', 'Amount', 'Date'],
        'rows': [
            [e.title or '-', e.user.email, e.category.name if e.category else 'Other', f'₹{e.amount:,.2f}', e.date.strftime('%d %b %Y')]
            for e in Expense.objects.select_related('user', 'category').order_by('-date', '-id')[:10]
        ],
    }
    return context
