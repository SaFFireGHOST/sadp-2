"""
Student Service - Business Layer
Contains all business logic for student operations (F8, F9)
"""

from persistence import student_repository
from services.external_integration import sync_to_core_platform


def get_student_profile(student_id):
    """
    Get a student's complete profile
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        Dict with student profile data
    """
    student = student_repository.find_student_by_id(student_id)
    
    if not student:
        return {
            'success': False,
            'message': 'Student not found'
        }
    
    # Remove sensitive data
    if 'password' in student:
        del student['password']
    
    return {
        'success': True,
        'profile': student
    }


def add_skill(student_id, skill_name, proficiency, evidence, certificate_id):
    """
    F8 - Add a skill to student's profile
    
    Args:
        student_id: Student's ObjectId as string
        skill_name: Name of the skill (e.g., "Python")
        proficiency: Proficiency level (Beginner, Intermediate, Advanced)
        evidence: URL or text description as proof
        certificate_id: ID of the certificate issued by an institute
    
    Returns:
        Dict with success status and message
    """
    # Validate proficiency level
    valid_proficiencies = ['Beginner', 'Intermediate', 'Advanced']
    if proficiency not in valid_proficiencies:
        return {
            'success': False,
            'message': f'Invalid proficiency level. Must be one of: {", ".join(valid_proficiencies)}'
        }
    
    # Create skill data
    skill_data = {
        'name': skill_name,
        'proficiency': proficiency,
        'evidence': evidence,
        'certificate_id': certificate_id
    }
    
    # Add skill to database
    success = student_repository.add_skill_to_student(student_id, skill_data)
    
    if not success:
        return {
            'success': False,
            'message': 'Failed to add skill. Student may not exist.'
        }
    
    # External Linkage: Sync to TA-2 Core Platform (The "Empty Arrow")
    sync_to_core_platform({
        'student_id': student_id,
        'event_type': 'SKILL_ADDED',
        'skill': skill_data
    })
    
    return {
        'success': True,
        'message': f'Skill "{skill_name}" added successfully. Status: Pending Verification.',
        'skill': skill_data
    }


def get_skills(student_id):
    """
    Get all skills for a student
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        Dict with skills list
    """
    skills = student_repository.get_student_skills(student_id)
    
    return {
        'success': True,
        'skills': skills
    }


def update_privacy_settings(student_id, share_with_industry, share_with_institution):
    """
    F9 - Update consent and privacy settings
    
    Args:
        student_id: Student's ObjectId as string
        share_with_industry: Boolean - share profile with industries
        share_with_institution: Boolean - share profile with institutions
    
    Returns:
        Dict with success status and updated settings
    """
    success = student_repository.update_privacy_settings(
        student_id,
        share_with_industry,
        share_with_institution
    )
    
    if not success:
        return {
            'success': False,
            'message': 'Failed to update privacy settings'
        }
    
    return {
        'success': True,
        'message': 'Privacy settings updated successfully',
        'privacy': {
            'shareWithIndustry': share_with_industry,
            'shareWithInstitution': share_with_institution
        }
    }


def get_privacy_settings(student_id):
    """
    Get current privacy settings for a student
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        Dict with privacy settings
    """
    privacy = student_repository.get_privacy_settings(student_id)
    
    return {
        'success': True,
        'privacy': privacy
    }


def get_recommendations(student_id):
    """
    Get matched job or training recommendations (Dummy Data)
    
    Args:
        student_id: Student's ObjectId as string
    
    Returns:
        Dict with recommendations list
    """
    # Dummy data
    recommendations = [
        {
            'id': 'job_101',
            'type': 'Job',
            'title': 'Junior Python Developer',
            'company': 'TechCorp Solutions',
            'match_score': 95,
            'skills_matched': ['Python', 'Flask', 'SQL'],
            'location': 'Remote'
        },
        {
            'id': 'training_202',
            'type': 'Training',
            'title': 'Advanced Data Science Bootcamp',
            'provider': 'DataWiz Academy',
            'match_score': 88,
            'skills_matched': ['Data Analysis', 'Statistics'],
            'duration': '12 Weeks'
        },
        {
            'id': 'job_103',
            'type': 'Job',
            'title': 'Frontend React Intern',
            'company': 'Creative Web Studio',
            'match_score': 82,
            'skills_matched': ['React', 'JavaScript', 'CSS'],
            'location': 'Bangalore'
        }
    ]
    
    return {
        'success': True,
        'recommendations': recommendations
    }


def apply_for_job(student_id, job_id):
    """
    Apply for a job or training
    
    Args:
        student_id: Student's ObjectId as string
        job_id: ID of the job or training
    
    Returns:
        Dict with success status
    """
    print(f"[BACKEND] Student {student_id} applied for {job_id}")
    
    return {
        'success': True,
        'message': 'Application submitted successfully'
    }
