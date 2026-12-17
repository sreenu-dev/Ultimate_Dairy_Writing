from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('drawings', '0004_rename_drawing_to_paper'),
    ]

    operations = [
        migrations.RenameField(
            model_name='book',
            old_name='id',
            new_name='book_id',
        ),
    ]
