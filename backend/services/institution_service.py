"""
Institution Service - Business Layer
Business logic for institution operations (Verification)
"""

from persistence import institution_repository, student_repository

def get_pending_verifications():
    """
    Get all pending skill verification requests
    
    Returns:
        Dict with success status and list of requests
    """
    pending_items = institution_repository.get_pending_verifications()
    
    return {
        'success': True,
        'verifications': pending_items
    }

def verify_skill_claim(student_id, skill_name, action):
    """
    Approve or Reject a skill claim
    
    Args:
        student_id: ID of the student
        skill_name: Name of the skill
        action: 'approve' or 'reject'
    
    Returns:
        Dict with success status and message
    """
    if action not in ['approve', 'reject']:
        return {
            'success': False,
            'message': 'Invalid action. Must be "approve" or "reject".'
        }
    
    new_status = 'Verified' if action == 'approve' else 'Rejected'
    
    success = student_repository.update_skill_status(student_id, skill_name, new_status)
    
    if success:
        return {
            'success': True,
            'message': f'Skill "{skill_name}" has been {new_status.lower()}.'
        }
    else:
        return {
            'success': False,
            'message': 'Failed to update skill status. Student or skill may not exist.'
        }


# ========== Course Management ==========

def add_course(institution_id, title, description, skills_taught):
    """Add a new course"""
    course_id = institution_repository.create_course(
        institution_id, title, description, skills_taught
    )
    return {
        'success': True,
        'message': f'Course "{title}" created successfully.',
        'course_id': course_id
    }


def get_courses(institution_id):
    """Get all courses for an institution"""
    courses = institution_repository.get_institution_courses(institution_id)
    return {
        'success': True,
        'courses': courses
    }


# ========== Certificate Issuance ==========

def issue_certificate(institution_id, student_email, course_name, skill_name):
    """Issue a certificate to a student"""
    cert = institution_repository.issue_certificate(
        institution_id, student_email, course_name, skill_name
    )
    return {
        'success': True,
        'message': f'Certificate issued to {student_email} for "{skill_name}".',
        'certificate': cert
    }


def get_certificates(institution_id):
    """Get all certificates issued by an institution"""
    certs = institution_repository.get_institution_certificates(institution_id)
    return {
        'success': True,
        'certificates': certs
    }


def get_dashboard_stats(institution_id):
    """Get stats for institution dashboard"""
    course_count = institution_repository.count_courses(institution_id)
    cert_count = institution_repository.count_issued_certificates(institution_id)
    pending_count = institution_repository.count_pending_verifications()
    
    return {
        'success': True,
        'stats': {
            'courses': course_count,
            'certificates': cert_count,
            'pending_verifications': pending_count
        }
    }
