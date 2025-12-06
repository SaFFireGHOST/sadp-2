"""
Industry Controller - Presentation Layer
DUMMY/SKELETON routes for Industry dashboard
"""

from flask import Blueprint, jsonify

industry_bp = Blueprint('industry', __name__, url_prefix='/api/industry')


@industry_bp.route('/dashboard', methods=['GET'])
def get_dashboard():
    """
    Industry Dashboard (DUMMY)
    GET /api/industry/dashboard
    Returns static mock data
    """
    return jsonify({
        'success': True,
        'message': 'Coming Soon',
        'data': {
            'title': 'Industry Dashboard',
            'description': 'This feature is under development.',
            'mockStats': {
                'totalCandidates': 1250,
                'matchedProfiles': 87,
                'pendingReviews': 12
            },
            'mockJobPostings': [
                {
                    'id': 1,
                    'title': 'Python Developer',
                    'status': 'Active',
                    'applicants': 45
                },
                {
                    'id': 2,
                    'title': 'Data Analyst',
                    'status': 'Active',
                    'applicants': 32
                }
            ]
        }
    }), 200


@industry_bp.route('/jobs', methods=['GET'])
def get_jobs():
    """
    Get Industry Jobs (DUMMY)
    GET /api/industry/jobs
    """
    return jsonify({
        'success': True,
        'message': 'Coming Soon - Job listings feature under development'
    }), 200


@industry_bp.route('/candidates', methods=['GET'])
def get_candidates():
    """
    Get Matched Candidates (DUMMY)
    GET /api/industry/candidates
    """
    return jsonify({
        'success': True,
        'message': 'Coming Soon - Candidate matching feature under development'
    }), 200
