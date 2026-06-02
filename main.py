# pyrefly: ignore [missing-import]
import database_model
# pyrefly: ignore [missing-import]
from fastapi import FastAPI,Depends
# pyrefly: ignore [missing-import]
from models import product
from database import session,engine
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
# pyrefly: ignore [missing-import]
import database_model
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware

products=[{"id":1,"title":"product1","price":100,"stock":10,"quantity":1},{"id":2,"title":"product2","price":200,"stock":20,"quantity":2},{"id":3,"title":"product3","price":300,"stock":30,"quantity":3}]
app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database_model.Base.metadata.create_all(bind=engine)
def get_db():
    db=session()
    try:
        yield db
    finally:
        db.close()


def init_db():
    db =session()
    count=db.query(database_model.product).count()
    if count==0:
        for product in products:
            db.add(database_model.product(**product))
        db.commit()
    db.close()

init_db()    
# pyrefly: ignore [parse-error]
@app.get("/product")
def get_product(db:Session=Depends(get_db)): 
    product=db.query(database_model.product).all() 
    return product
@app.get("/product/{id}")
def get_product_by_id(id: int,db:Session=Depends(get_db)):
    product=db.query(database_model.product).filter(database_model.product.id==id).first()
    return product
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
def add_product(product: product,db:Session=Depends(get_db)):

    new_product = database_model.product(
        id=product.id,
        title=product.title,
        price=product.price,
        stock=product.stock,
        quantity=product.quantity
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    db.close()

    return new_product
@app.put("/product/{id}")
def update_product(id: int, product: product, db: Session = Depends(get_db)):
    db_product = db.query(database_model.product).filter(
        database_model.product.id == id
    ).first()

    if not db_product:
        return {"message": "product not found"}

    db_product.title = product.title
    db_product.price = product.price
    db_product.stock = product.stock
    db_product.quantity = product.quantity

    db.commit()
    db.refresh(db_product)

    return db_product
@app.delete("/product/{id}")
def delete_product(id: int, db: Session = Depends(get_db)):
    db_product = db.query(database_model.product).filter(
        database_model.product.id == id
    ).first()

    if not db_product:
        return {"message": "product not found"}

    db.delete(db_product)
    db.commit()

    return {"message": "deleted successfully"}