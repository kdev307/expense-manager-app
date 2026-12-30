import secrets
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.db.models import Q
from django.db.models.functions import Lower
from django.utils import timezone

from users.models import PREMIUM_ROLES

INVITATION_DAYS = 14


def new_token():
    return secrets.token_urlsafe(32)


class ConnectionQuerySet(models.QuerySet):
    def active(self):
        """Accepted, and whoever set it up still has premium."""
        return self.filter(accepted_at__isnull=False, created_by__role__in=PREMIUM_ROLES)

    def open(self):
        """Accepted, or still waiting for an answer."""
        oldest = timezone.now() - timedelta(days=INVITATION_DAYS)
        return self.filter(Q(accepted_at__isnull=False) | Q(created_at__gte=oldest))

    def owned_by(self, user):
        return self.filter(
            Q(direction=Connection.Direction.SHARE, created_by=user)
            | Q(direction=Connection.Direction.REQUEST, invited_user=user)
        )

    def viewed_by(self, user):
        return self.filter(
            Q(direction=Connection.Direction.SHARE, invited_user=user)
            | Q(direction=Connection.Direction.REQUEST, created_by=user)
        )


class Connection(models.Model):
    """Lets one person (the viewer) follow the expenses of another (the owner).

    Either can set it up. The other must accept through a link sent to their
    email, because signing up does not prove that an address is theirs.
    """

    class Direction(models.TextChoices):
        SHARE = 'share', 'Shares their own account'
        REQUEST = 'request', 'Asks for access to the account of the other'

    class Access(models.TextChoices):
        REPORT = 'report', 'Monthly report by email'
        VIEW = 'view', 'See expenses'
        MANAGE = 'manage', 'See and change expenses'

    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_connections')
    direction = models.CharField(max_length=10, choices=Direction.choices)
    email = models.EmailField('invited email')
    # Set on accepting. Stays empty for people who only get reports and have no account
    invited_user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='accepted_connections',
    )
    access = models.CharField(max_length=10, choices=Access.choices)
    token = models.CharField(max_length=64, unique=True, default=new_token, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)

    objects = ConnectionQuerySet.as_manager()

    class Meta:
        constraints = [
            models.UniqueConstraint('created_by', 'direction', Lower('email'), name='one_connection_per_person'),
        ]

    def __str__(self):
        return f'{self.created_by.email} {self.direction} {self.email}'

    @property
    def is_share(self):
        return self.direction == self.Direction.SHARE

    @property
    def owner(self):
        return self.created_by if self.is_share else self.invited_user

    @property
    def viewer_email(self):
        return self.email if self.is_share else self.created_by.email

    @property
    def needs_account(self):
        """Only getting reports works without an account."""
        return not (self.is_share and self.access == self.Access.REPORT)

    @property
    def link(self):
        return f'{settings.FRONTEND_URL}/invitation/{self.token}'


class ReportDelivery(models.Model):
    """Remembers sent reports, so that running the command twice sends them once."""

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    email = models.EmailField()
    month = models.DateField()
    sent_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'report deliveries'
        constraints = [models.UniqueConstraint(fields=['owner', 'email', 'month'], name='one_report_per_month')]
