# pyrefly: ignore [missing-import]
from fastapi import FastAPI
# pyrefly: ignore [missing-import]
from models import product
products=[{"id":1,"title":"product1","price":100,"stock":10,"quantity":1},{"id":2,"title":"product2","price":200,"stock":20,"quantity":2},{"id":3,"title":"product3","price":300,"stock":30,"quantity":3}]
app=FastAPI()
@app.get("/product")
def get_product():
    return products
@app.get("/product/{id}")
def get_product_by_id(id: int):
    return products[id - 1]
@app.get("/")
def read_root():
    return {"message":"Hello World"}
@app.get("/greet")
def greet():
    return {"message": "hello"}
@app.get("/bye")
def bye():
    return "bye"
@app.post("/product")
def add_product(product:product):
    products.append(product)
    return product
@app.put("/product/{id}")
def update_product(id:int,product:product):
    for i in range(len(products)):
        if products[i]["id"]==id:
            products[i]=product
            return products
    return {"message":"product not found"}
@app.delete("/product/{id}")
def delete_product(id:int):
    for i in range(len(products)):
        if products[i]["id"]==id:
            products.pop(i)
            return products
    return {"message":"product not found"}