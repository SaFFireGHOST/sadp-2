"""
Institution Repository - Persistence Layer
Data access operations for institution-related data
"""

from persistence.database import get_collection
from datetime import datetime

def get_pending_verifications():
    """
    Find all students with skills that have 'Pending' status
    
    Returns:
        List of dicts containing student info and the specific pending skill
    """
    collection = get_collection('students')
    
    pipeline = [
        # Unwind skills array to process individual skills
        {'$unwind': '$skills'},
        # Match only pending skills
        {'$match': {'skills.status': 'Pending'}},
        # Project only necessary fields
        {'$project': {
            '_id': 1,
            'name': 1,
            'email': 1,
            'skill': '$skills'
        }}
    ]
    
    try:
        results = list(collection.aggregate(pipeline))
        # Convert ObjectIds to strings
        for res in results:
            res['_id'] = str(res['_id'])
        return results
    except Exception as e:
        print(f"Error getting pending verifications: {e}")
        return []


def create_institution(name, email, password_hash):
    """
    Create a new institution
    """
    collection = get_collection('institutions')
    
    doc = {
        'name': name,
        'email': email,
        'password': password_hash,
        'role': 'institution',
        'createdAt': datetime.utcnow()
    }
    
    result = collection.insert_one(doc)
    return str(result.inserted_id)


def find_institution_by_email(email):
    """Find institution by email"""
    collection = get_collection('institutions')
    inst = collection.find_one({'email': email})
    if inst:
        inst['_id'] = str(inst['_id'])
    return inst


# ========== Course Management ==========

def create_course(institution_id, title, description, skills_taught):
    """Create a new course"""
    collection = get_collection('courses')
    
    doc = {
        'institution_id': institution_id,
        'title': title,
        'description': description,
        'skills_taught': skills_taught,
        'createdAt': datetime.utcnow()
    }
    
    result = collection.insert_one(doc)
    return str(result.inserted_id)


def get_institution_courses(institution_id):
    """Get all courses for an institution"""
    collection = get_collection('courses')
    courses = list(collection.find({'institution_id': institution_id}))
    for course in courses:
        course['_id'] = str(course['_id'])
    return courses


def get_all_courses():
    """Get all courses (for student recommendations)"""
    collection = get_collection('courses')
    courses = list(collection.find())
    for course in courses:
        course['_id'] = str(course['_id'])
    return courses


# ========== Certificate Issuance ==========

def issue_certificate(institution_id, student_email, course_name, skill_name):
    """Issue a certificate to a student"""
    collection = get_collection('certificates')
    
    doc = {
        'institution_id': institution_id,
        'student_email': student_email,
        'course_name': course_name,
        'skill_name': skill_name,
        'certificate_id': f"CERT-{datetime.now().strftime('%Y%m%d%H%M%S')}",
        'issue_date': datetime.utcnow(),
        'status': 'Issued'
    }
    
    result = collection.insert_one(doc)
    doc['_id'] = str(result.inserted_id)
    return doc


def get_institution_certificates(institution_id):
    """Get all certificates issued by an institution"""
    collection = get_collection('certificates')
    certs = list(collection.find({'institution_id': institution_id}))
    for cert in certs:
        cert['_id'] = str(cert['_id'])
    return certs


def get_student_certificates(student_email):
    """Get all certificates for a student"""
    collection = get_collection('certificates')
    certs = list(collection.find({'student_email': student_email}))
    for cert in certs:
        cert['_id'] = str(cert['_id'])
    return certs


# ========== Stats ==========

def count_courses(institution_id):
    """Count courses for an institution"""
    collection = get_collection('courses')
    return collection.count_documents({'institution_id': institution_id})


def count_issued_certificates(institution_id):
    """Count certificates issued by an institution"""
    collection = get_collection('certificates')
    return collection.count_documents({'institution_id': institution_id})


def count_pending_verifications():
    """Count all pending verifications (global for now)"""
    # Note: In a real app, this might be filtered by institution if students link to specific institutions
    collection = get_collection('students')
    pipeline = [
        {'$unwind': '$skills'},
        {'$match': {
            'skills.status': 'Pending',
            'skills.certificate_id': {'$exists': True, '$ne': ''}
        }},
        {'$count': 'count'}
    ]
    result = list(collection.aggregate(pipeline))
    return result[0]['count'] if result else 0
