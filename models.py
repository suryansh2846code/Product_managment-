# pyrefly: ignore [missing-import]
from pydantic import BaseModel

class product(BaseModel):
    id: int
    title: str
    price: float
    stock: int
    quantity: int
