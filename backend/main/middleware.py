import time
from django.utils.deprecation import MiddlewareMixin
from .metrics import request_latency, request_count, error_count


class PrometheusMetricsMiddleware(MiddlewareMixin):
    """
    Middleware to collect Prometheus metrics for each request
    """

    def process_request(self, request):
        """Store the start time of the request"""
        request._start_time = time.time()
        return None

    def process_response(self, request, response):
        """Record metrics after the response is ready"""
        # Skip metrics endpoint itself to avoid recursion
        if request.path == '/metrics':
            return response

        # Calculate request duration
        if hasattr(request, '_start_time'):
            duration = time.time() - request._start_time
        else:
            duration = 0

        # Get request details
        method = request.method
        endpoint = self._get_endpoint(request.path)
        status = response.status_code

        # Record latency
        request_latency.labels(
            method=method,
            endpoint=endpoint,
            status=status
        ).observe(duration)

        # Record request count
        request_count.labels(
            method=method,
            endpoint=endpoint,
            status=status
        ).inc()

        # Record errors (4xx and 5xx)
        if status >= 400:
            error_type = 'client_error' if status < 500 else 'server_error'
            error_count.labels(
                method=method,
                endpoint=endpoint,
                error_type=error_type
            ).inc()

        return response

    def process_exception(self, request, exception):
        """Record unhandled exceptions"""
        method = request.method
        endpoint = self._get_endpoint(request.path)

        error_count.labels(
            method=method,
            endpoint=endpoint,
            error_type='exception'
        ).inc()

        return None

    def _get_endpoint(self, path):
        """
        Normalize endpoint paths to avoid high cardinality
        Replace IDs with placeholders
        """
        # Simple normalization - replace numeric IDs
        import re
        normalized = re.sub(r'/\d+/', '/{id}/', path)
        normalized = re.sub(r'/\d+$', '/{id}', normalized)
        return normalized