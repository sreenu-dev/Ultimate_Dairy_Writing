from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('drawings', '0005_rename_book_id'),
    ]

    operations = [
        migrations.AddField(
            model_name='book',
            name='book_type',
            field=models.CharField(
                choices=[('standard', 'Standard'), ('diary', 'Dairy')],
                default='standard',
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name='book',
            name='diary_year',
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
    ]
