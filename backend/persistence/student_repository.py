"""
Student Repository - Persistence Layer
Data access operations for student collection in db_student
"""

from datetime import datetime
from bson import ObjectId
from persistence.database import get_collection

COLLECTION_NAME = 'students'


def get_students_collection():
    """Get the students collection"""
    return get_collection(COLLECTION_NAME)


def create_student(email, password_hash, name):
    """
    Create a new student in the database
    
    Args:
        email: Student's email (unique)
        password_hash: Hashed password
        name: Student's name
    
    Returns:
        Inserted document ID as string
    """
    collection = get_students_collection()
    
    student_doc = {
        'email': email,
        'password': password_hash,
        'name': name,
        'role': 'student',
        'skills': [],
        'privacy': {
            'shareWithIndustry': False,
            'shareWithInstitution': False
        },
        'createdAt': datetime.utcnow()
    }
    
    result = collection.insert_one(student_doc)
    return str(result.inserted_id)


def find_student_by_email(email):
    """
    Find a student by email
    
    Args:
        email: Student's email
    
    Returns:
        Student document or None
    """
    collection = get_students_collection()
    student = collection.find_one({'email': email})
    
    if student:
        student['_id'] = str(student['_id'])
    
    return student


def find_student_by_id(student_id):
    """
    Find a student by ID
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        Student document or None
    """
    collection = get_students_collection()
    
    try:
        student = collection.find_one({'_id': ObjectId(student_id)})
        if student:
            student['_id'] = str(student['_id'])
        return student
    except Exception:
        return None


def add_skill_to_student(student_id, skill_data):
    """
    Add a skill to a student's profile
    
    Args:
        student_id: Student's ObjectId as string
        skill_data: Dict with name, proficiency, evidence, certificate_id
    
    Returns:
        True if successful, False otherwise
    """
    collection = get_students_collection()
    
    # Ensure status is set to Pending
    skill_data['status'] = 'Pending'
    
    try:
        result = collection.update_one(
            {'_id': ObjectId(student_id)},
            {'$push': {'skills': skill_data}}
        )
        return result.modified_count > 0
    except Exception:
        return False


def update_skill_status(student_id, skill_name, status):
    """
    Update the status of a specific skill
    
    Args:
        student_id: Student's ObjectId as string
        skill_name: Name of the skill to update
        status: New status (Pending, Verified, Rejected)
    
    Returns:
        True if successful, False otherwise
    """
    collection = get_students_collection()
    
    try:
        result = collection.update_one(
            {
                '_id': ObjectId(student_id),
                'skills.name': skill_name
            },
            {'$set': {'skills.$.status': status}}
        )
        return result.modified_count > 0
    except Exception:
        return False


def get_student_skills(student_id):
    """
    Get all skills for a student
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        List of skills or empty list
    """
    student = find_student_by_id(student_id)
    
    if student:
        return student.get('skills', [])
    
    return []


def update_privacy_settings(student_id, share_with_industry, share_with_institution):
    """
    Update a student's privacy settings
    
    Args:
        student_id: Student's ObjectId as string
        share_with_industry: Boolean
        share_with_institution: Boolean
    
    Returns:
        True if successful, False otherwise
    """
    collection = get_students_collection()
    
    try:
        result = collection.update_one(
            {'_id': ObjectId(student_id)},
            {'$set': {
                'privacy.shareWithIndustry': share_with_industry,
                'privacy.shareWithInstitution': share_with_institution
            }}
        )
        return result.modified_count > 0 or result.matched_count > 0
    except Exception:
        return False


def get_privacy_settings(student_id):
    """
    Get a student's privacy settings
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        Privacy settings dict or default values
    """
    student = find_student_by_id(student_id)
    
    if student:
        return student.get('privacy', {
            'shareWithIndustry': False,
            'shareWithInstitution': False
        })
    
    return {
        'shareWithIndustry': False,
        'shareWithInstitution': False
    }
