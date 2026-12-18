"""create ticket comments

Revision ID: 053858ed49a8
Revises: 3a42e2fd1c68
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision: str = "053858ed49a8"

down_revision: Union[str, Sequence[str], None] = (
    "3a42e2fd1c68"
)

branch_labels: Union[str, Sequence[str], None] = None

depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "ticket_comments",

        sa.Column(
            "id",
            sa.BigInteger(),
            autoincrement=True,
            nullable=False
        ),

        sa.Column(
            "ticket_id",
            sa.BigInteger(),
            nullable=False
        ),

        sa.Column(
            "user_id",
            sa.BigInteger(),
            nullable=False
        ),

        sa.Column(
            "comment",
            sa.Text(),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False
        ),

        sa.ForeignKeyConstraint(
            ["ticket_id"],
            ["tickets.id"]
        ),

        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"]
        ),

        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "idx_comment_ticket",
        "ticket_comments",
        ["ticket_id"],
        unique=False
    )

    op.create_index(
        "idx_comment_user",
        "ticket_comments",
        ["user_id"],
        unique=False
    )


def downgrade() -> None:

    op.drop_index(
        "idx_comment_user",
        table_name="ticket_comments"
    )

    op.drop_index(
        "idx_comment_ticket",
        table_name="ticket_comments"
    )

    op.drop_table("ticket_comments")