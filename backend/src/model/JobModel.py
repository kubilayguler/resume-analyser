from src.config.db import db


class Job(db.Model):
    __tablename__ = 'job'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    title = db.Column(db.String(120), nullable=False)
    job_description = db.Column(db.Text, nullable=False)
    location = db.Column(db.String(120), nullable=False)
    company = db.Column(db.String(120), nullable=False)
    category = db.Column(db.String(100), nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    user = db.relationship('User', backref=db.backref('jobs', lazy=True))
    resumes = db.relationship('Resume', back_populates='job', lazy=True)

    def __repr__(self) -> str:
        return f"<Job id={self.id} title={self.title!r}>"