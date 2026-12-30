import logging
from smtplib import SMTPException

from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from rest_framework import exceptions, status

logger = logging.getLogger(__name__)


class EmailUnavailable(exceptions.APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = 'The email could not be sent. Please try again later.'


def send_email(to, subject, template, context):
    """Sends templates/email/<template>.txt, with the .html version for apps that show it."""
    message = EmailMultiAlternatives(subject, render_to_string(f'email/{template}.txt', context), to=[to])
    message.attach_alternative(render_to_string(f'email/{template}.html', context), 'text/html')
    try:
        message.send()
    except (SMTPException, OSError) as error:
        logger.exception('Could not send the "%s" email', template)
        raise EmailUnavailable() from error


def send_invitation(connection):
    sender = connection.created_by.email
    subject = (
        f'{sender} wants to share their expenses with you' if connection.is_share
        else f'{sender} asks for access to your expenses'
    )
    send_email(connection.email, subject, 'invitation', {'connection': connection, 'sender': sender, 'subject': subject})
