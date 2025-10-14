from io import BytesIO
from typing import BinaryIO, Union

import fitz  # PyMuPDF
from docx import Document


def extract_text_from_file(file_stream: Union[BinaryIO, BytesIO], filename: str) -> str:
    """Extract plain text from an uploaded file stream.

    Supports PDF and DOCX files. Raises ValueError for unsupported types
    or when the file cannot be processed.
    """
    if not filename:
        raise ValueError('Filename is required to determine file type')

    extension = filename.rsplit('.', 1)
    if len(extension) != 2:
        raise ValueError('Unsupported file type')

    file_extension = extension[1].lower()

    try:
        file_stream.seek(0)
    except (AttributeError, OSError):
        raise ValueError('Invalid file stream')

    if file_extension == 'pdf':
        return _extract_from_pdf(file_stream)
    if file_extension == 'docx':
        return _extract_from_docx(file_stream)

    raise ValueError('Unsupported file type')


def _extract_from_pdf(file_stream: Union[BinaryIO, BytesIO]) -> str:
    """Extract text from PDF using PyMuPDF (fitz) for better character support."""
    try:
        # Read the PDF bytes
        pdf_bytes = file_stream.read()
        
        # Open PDF with PyMuPDF
        pdf_document = fitz.open(stream=pdf_bytes, filetype="pdf")
        
        text_fragments = []
        for page_num in range(pdf_document.page_count):
            page = pdf_document[page_num]
            page_text = page.get_text()
            if page_text:
                text_fragments.append(page_text.strip())
        
        pdf_document.close()
        
        text = '\n'.join(filter(None, text_fragments))
        # Remove NULL characters that PostgreSQL cannot handle
        return text.replace('\x00', '')
    except Exception as e:
        raise ValueError(f'Failed to extract text from PDF: {str(e)}')


def _extract_from_docx(file_stream: Union[BinaryIO, BytesIO]) -> str:
    document = Document(file_stream)
    paragraphs = [para.text.strip() for para in document.paragraphs if para.text]
    text = '\n'.join(paragraphs)
    # Remove NULL characters that PostgreSQL cannot handle
    return text.replace('\x00', '')
