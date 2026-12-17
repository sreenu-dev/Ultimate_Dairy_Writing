from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('drawings', '0003_book'),
    ]

    operations = [
        migrations.RenameModel(
            old_name='Drawing',
            new_name='Paper',
        ),
        migrations.RenameField(
            model_name='paper',
            old_name='id',
            new_name='paper_id',
        ),
        migrations.RemoveField(
            model_name='book',
            name='papers',
        ),
        migrations.AddField(
            model_name='paper',
            name='book',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='papers',
                to='drawings.book',
            ),
        ),
    ]
