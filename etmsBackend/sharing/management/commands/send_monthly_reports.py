from datetime import date

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from sharing.reports import last_month, send_monthly_report


class Command(BaseCommand):
    help = 'Emails the monthly expense reports. Run it once a day: nobody gets the same report twice.'

    def add_arguments(self, parser):
        parser.add_argument('--month', help='YYYY-MM (default: last month)')

    def handle(self, *, month, **options):
        try:
            month = date.fromisoformat(f'{month}-01') if month else last_month()
        except ValueError:
            raise CommandError('--month must look like 2026-12.')

        sent = failed = 0
        for owner in get_user_model().objects.filter(is_active=True).iterator():
            results = send_monthly_report(owner, month)
            sent += results[0]
            failed += results[1]
        self.stdout.write(self.style.SUCCESS(f'Sent {sent} reports for {month:%B %Y}'))
        if failed:
            raise CommandError(f'{failed} reports could not be sent. Run the command again to retry them.')
