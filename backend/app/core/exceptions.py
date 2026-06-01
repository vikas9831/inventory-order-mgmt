from fastapi import HTTPException, status


class AppException(HTTPException):
    def __init__(self, detail: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=status_code, detail=detail)


class NotFoundError(AppException):
    def __init__(self, resource: str, identifier: str | int):
        super().__init__(
            detail=f"{resource} with id '{identifier}' not found",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class ConflictError(AppException):
    def __init__(self, detail: str):
        super().__init__(detail=detail, status_code=status.HTTP_409_CONFLICT)


class InsufficientStockError(AppException):
    def __init__(self, product_name: str, available: int, requested: int):
        super().__init__(
            detail=(
                f"Insufficient stock for '{product_name}': "
                f"available={available}, requested={requested}"
            ),
            status_code=status.HTTP_400_BAD_REQUEST,
        )
