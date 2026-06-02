# pyrefly: ignore [missing-import]
from sqlalchemy import Column,Integer,String,Float
# pyrefly: ignore [missing-import]
from sqlalchemy.ext.declarative import declarative_base
Base=declarative_base()



class product(Base):

    __tablename__="products"
    # pyrefly: ignore [invalid-annotation]
    id= Column(Integer,primary_key=True,index=True)
    # pyrefly: ignore [invalid-annotation]
    title= Column(String)
    # pyrefly: ignore [invalid-annotation]
    price= Column(Float)
    # pyrefly: ignore [invalid-annotation]
    stock= Column(Integer)
    # pyrefly: ignore [invalid-annotation]
    quantity= Column(Integer)