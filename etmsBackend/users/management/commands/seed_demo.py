import random
from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from expenses.models import Category, Expense

DEMO_EMAIL = 'demo@example.com'
DEMO_PASSWORD = 'Demo-pass-2468'

# Category: (average number a month, [(title, lowest amount, highest amount)])
SPENDING = {
    'Food': (11, [('Groceries', 400, 2200), ('Team lunch', 250, 900), ('Coffee', 80, 320), ('Dinner out', 600, 2400), ('Snacks', 50, 300)]),
    'Transport': (8, [('Metro card recharge', 200, 500), ('Cab ride', 120, 650), ('Fuel', 500, 2000), ('Bus ticket', 30, 120)]),
    'Bills': (3, [('Electricity bill', 900, 2800), ('Internet bill', 700, 1200), ('Mobile recharge', 239, 899)]),
    'Shopping': (3, [('Clothes', 700, 4200), ('Home supplies', 250, 1800), ('Headphones', 900, 3500)]),
    'Entertainment': (3, [('Movie night', 300, 900), ('Streaming subscription', 149, 649), ('Bowling', 400, 1200)]),
    'Health': (1, [('Pharmacy', 120, 900), ('Doctor visit', 500, 1500), ('Gym membership', 1000, 2000)]),
    'Event': (1, [('Concert tickets', 800, 3500), ('Birthday gift', 500, 2500)]),
}


class Command(BaseCommand):
    help = 'Adds realistic sample expenses for the last few months, for development only.'

    def add_arguments(self, parser):
        parser.add_argument('--email', default=DEMO_EMAIL, help=f'Account to fill (default: {DEMO_EMAIL}, created if missing)')
        parser.add_argument('--months', type=int, default=8, help='How many months of data to add (default: 8)')
        parser.add_argument('--replace', action='store_true', help="Delete the account's existing expenses first")

    @transaction.atomic
    def handle(self, *, email, months, replace, **options):
        if not settings.DEBUG:
            raise CommandError('Sample data can only be added when DJANGO_DEBUG is True.')
        if not 1 <= months <= 36:
            raise CommandError('--months must be between 1 and 36.')

        User = get_user_model()
        user = User.objects.filter(email__iexact=email).first()
        if user is None:
            if email != DEMO_EMAIL:
                raise CommandError(f'There is no account for {email}. Sign up first.')
            user = User.objects.create_user(
                username=email, email=email, password=DEMO_PASSWORD, first_name='Demo', last_name='User',
            )
        existing = Expense.objects.filter(user=user)
        if existing.exists():
            if not replace:
                raise CommandError(f'{email} already has expenses. Add --replace to delete them and start again.')
            existing.delete()

        expenses, dates = self.build(user, months)
        created = Expense.objects.bulk_create(expenses)
        # Expense.date is always set to today on creation, so change it afterwards
        for expense, date in zip(created, dates):
            expense.date = date
        Expense.objects.bulk_update(created, ['date'], batch_size=500)

        self.stdout.write(self.style.SUCCESS(f'Added {len(created)} expenses to {email}'))
        if email == DEMO_EMAIL:
            self.stdout.write(f'Log in with {DEMO_EMAIL} and {DEMO_PASSWORD}')

    def build(self, user, months):
        rng = random.Random(2468) # The same data every time
        categories = {name: Category.objects.get_or_create(name=name)[0] for name in SPENDING}
        today = timezone.localdate()
        month = today.replace(day=1)
        entries = []
        for _ in range(months):
            next_month = (month + timedelta(days=32)).replace(day=1)
            days = (next_month - month).days
            busy = rng.uniform(0.75, 1.25) # Some months cost more than others
            for name, (average, items) in SPENDING.items():
                for _ in range(max(1, round(average * busy + rng.uniform(-1, 1)))):
                    title, low, high = rng.choice(items)
                    date = month + timedelta(days=rng.randrange(days))
                    amount = Decimal(rng.randint(low, high))
                    if date <= today:
                        entries.append((date, title, categories[name], amount))
            month = (month - timedelta(days=1)).replace(day=1)
        entries.sort(key=lambda entry: entry[0]) # Newest get the highest IDs
        expenses = [Expense(user=user, title=t, category=c, amount=a) for _, t, c, a in entries]
        return expenses, [entry[0] for entry in entries]
