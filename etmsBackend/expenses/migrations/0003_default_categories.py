from django.db import migrations

DEFAULT_CATEGORIES = ['Food', 'Entertainment', 'Transport', 'Shopping', 'Bills', 'Health', 'Event']


def add_categories(apps, schema_editor):
    Category = apps.get_model('expenses', 'Category')
    for name in DEFAULT_CATEGORIES:
        Category.objects.get_or_create(name=name)


class Migration(migrations.Migration):

    dependencies = [
        ('expenses', '0002_positive_amount'),
    ]

    operations = [
        # Categories are kept on reverse, because expenses may be using them
        migrations.RunPython(add_categories, migrations.RunPython.noop),
    ]
