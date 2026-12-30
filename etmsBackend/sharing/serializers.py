from rest_framework import serializers

from .models import Connection

MAX_CONNECTIONS = 5


class ConnectionSerializer(serializers.ModelSerializer):
    my_role = serializers.SerializerMethodField(help_text='"owner" if it is about your expenses, "viewer" if about theirs')
    person = serializers.SerializerMethodField(help_text='Email of the other person')
    is_accepted = serializers.SerializerMethodField()
    is_paused = serializers.SerializerMethodField(help_text='Whoever set it up no longer has premium')
    account = serializers.SerializerMethodField(help_text='ID to use as "account" for expenses, if you can open it')

    class Meta:
        model = Connection
        fields = ['id', 'direction', 'email', 'access', 'my_role', 'person', 'is_accepted', 'is_paused', 'account']
        extra_kwargs = {'email': {'write_only': True}}

    def is_mine(self, connection):
        return connection.created_by_id == self.context['request'].user.id

    def get_my_role(self, connection) -> str:
        return 'owner' if self.is_mine(connection) == connection.is_share else 'viewer'

    def get_person(self, connection) -> str:
        return connection.email if self.is_mine(connection) else connection.created_by.email

    def get_is_accepted(self, connection) -> bool:
        return connection.accepted_at is not None

    def get_is_paused(self, connection) -> bool:
        return not connection.created_by.is_premium

    def get_account(self, connection) -> int | None:
        can_open = (
            self.get_my_role(connection) == 'viewer'
            and connection.accepted_at
            and connection.created_by.is_premium
            and connection.access != Connection.Access.REPORT
        )
        return connection.owner.id if can_open else None

    def validate(self, attrs):
        user = self.context['request'].user
        if attrs['email'].lower() == user.email.lower():
            raise serializers.ValidationError({'email': ['This is your own email.']})
        mine = Connection.objects.open().filter(created_by=user)
        if mine.filter(direction=attrs['direction'], email__iexact=attrs['email']).exists():
            raise serializers.ValidationError({'email': ['You have already added this person.']})
        if mine.count() >= MAX_CONNECTIONS:
            raise serializers.ValidationError({'email': [f'You can add up to {MAX_CONNECTIONS} people.']})
        return attrs


class InvitationSerializer(serializers.ModelSerializer):
    sender = serializers.EmailField(source='created_by.email', read_only=True)
    is_accepted = serializers.SerializerMethodField()
    needs_account = serializers.BooleanField(read_only=True)

    class Meta:
        model = Connection
        fields = ['direction', 'access', 'email', 'sender', 'is_accepted', 'needs_account']
        read_only_fields = fields

    def get_is_accepted(self, connection) -> bool:
        return connection.accepted_at is not None


class SendReportSerializer(serializers.Serializer):
    month = serializers.RegexField(r'^2\d{3}-(0[1-9]|1[0-2])$', help_text='YYYY-MM')
