# app/repositories/base.py

from typing import TypeVar, Generic, Type, Optional, List
from sqlalchemy.orm import Session
from app.database.session import Base

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    def __init__(self, model: Type[ModelType]):
        self.model = model

    def get(self, db: Session, id: int, user_id: int = None) -> Optional[ModelType]:
        query = db.query(self.model).filter(self.model.id == id)
        if user_id is not None and hasattr(self.model, 'user_id'):
            query = query.filter(self.model.user_id == user_id)
        return query.first()

    def get_multi(
        self, db: Session, skip: int = 0, limit: int = 100, user_id: int = None
    ) -> List[ModelType]:
        query = db.query(self.model)
        if user_id is not None and hasattr(self.model, 'user_id'):
            query = query.filter(self.model.user_id == user_id)
        return query.offset(skip).limit(limit).all()

    def create(self, db: Session, obj_in) -> ModelType:
        if hasattr(obj_in, 'model_dump'):
            # Pydantic model
            obj_data = obj_in.model_dump()
        elif hasattr(obj_in, '__dict__'):
            # Simple object with attributes
            obj_data = obj_in.__dict__
        else:
            # Dictionary
            obj_data = obj_in

        db_obj = self.model(**obj_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: ModelType, obj_in) -> ModelType:
        if hasattr(obj_in, 'model_dump'):
            # Pydantic model
            obj_data = obj_in.model_dump(exclude_unset=True)
        elif hasattr(obj_in, '__dict__'):
            # Simple object with attributes
            obj_data = obj_in.__dict__
        else:
            # Dictionary
            obj_data = obj_in
        for field, value in obj_data.items():
            setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, id: int, user_id: int = None) -> ModelType:
        query = db.query(self.model).filter(self.model.id == id)
        if user_id is not None and hasattr(self.model, 'user_id'):
            query = query.filter(self.model.user_id == user_id)
        obj = query.first()
        if obj:
            db.delete(obj)
            db.commit()
        return obj
