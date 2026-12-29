from django.core.paginator import Paginator
from django.db.models import Sum
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class ExpensePagination(PageNumberPagination):
    """Also gives the total amount of all matches, not only of this page.

    A page past the end gives the last one, which happens after deleting the
    only expense on it.
    """

    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100

    def paginate_queryset(self, queryset, request, view=None):
        self.total_amount = queryset.order_by().aggregate(total=Sum("amount"))["total"] or 0
        paginator = Paginator(queryset, self.get_page_size(request))
        self.page = paginator.get_page(request.query_params.get(self.page_query_param))
        return list(self.page)

    def get_paginated_response(self, data):
        return Response({
            "count": self.page.paginator.count,
            "total_amount": f"{self.total_amount:.2f}",
            "page": self.page.number,
            "pages": self.page.paginator.num_pages,
            "results": data,
        })

    def get_paginated_response_schema(self, schema):
        properties = {
            "count": {"type": "integer", "description": "All matching expenses"},
            "total_amount": {"type": "string", "format": "decimal", "description": "Their total"},
            "page": {"type": "integer"},
            "pages": {"type": "integer"},
            "results": schema,
        }
        return {"type": "object", "properties": properties, "required": list(properties)}
