"""Add profile and summary fields

Revision ID: c3d4e5f6g7h8
Revises: b2c3d4e5f6g7
Create Date: 2025-12-07 14:00:00

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'c3d4e5f6g7h8'
down_revision = 'b2c3d4e5f6g7'
branch_labels = None
depends_on = None


def upgrade():
    # Add summary to resume table
    with op.batch_alter_table('resume', schema=None) as batch_op:
        batch_op.add_column(sa.Column('summary', sa.Text(), nullable=True))

    # Add profile fields to user table
    with op.batch_alter_table('user', schema=None) as batch_op:
        batch_op.add_column(sa.Column('title', sa.String(length=100), nullable=True))
        batch_op.add_column(sa.Column('bio', sa.Text(), nullable=True))
        batch_op.add_column(sa.Column('location', sa.String(length=100), nullable=True))
        batch_op.add_column(sa.Column('phone', sa.String(length=20), nullable=True))
        batch_op.add_column(sa.Column('linkedin_url', sa.String(length=255), nullable=True))
        batch_op.add_column(sa.Column('is_open_to_work', sa.Boolean(), server_default='0', nullable=False))


def downgrade():
    # Remove profile fields from user table
    with op.batch_alter_table('user', schema=None) as batch_op:
        batch_op.drop_column('is_open_to_work')
        batch_op.drop_column('linkedin_url')
        batch_op.drop_column('phone')
        batch_op.drop_column('location')
        batch_op.drop_column('bio')
        batch_op.drop_column('title')

    # Remove summary from resume table
    with op.batch_alter_table('resume', schema=None) as batch_op:
        batch_op.drop_column('summary')
