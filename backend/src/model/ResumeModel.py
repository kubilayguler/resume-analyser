from src.config.db import db
import json


class Resume(db.Model):
    __tablename__ = 'resume'

    id = db.Column(db.Integer, primary_key=True)
    resume_text = db.Column(db.Text, nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(255), nullable=True)
    mime_type = db.Column(db.String(120), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    job_id = db.Column(db.Integer, db.ForeignKey('job.id'), nullable=True)
    analysis_data = db.Column(db.JSON, nullable=True)  # JSON olarak analiz sonuçları
    analysis_method = db.Column(db.String(50), nullable=True)  # 'model-best' veya 'gemini'
    category = db.Column(db.String(100), nullable=True)  # Predicted category
    summary = db.Column(db.Text, nullable=True)  # 3-5 cümlelik özet
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    user = db.relationship('User', backref=db.backref('resumes', lazy=True))
    job = db.relationship('Job', back_populates='resumes')

    def __repr__(self) -> str:
        return f"<Resume id={self.id} user_id={self.user_id} job_id={self.job_id}>"