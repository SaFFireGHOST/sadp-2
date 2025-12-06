"""
Authentication Controller - Presentation Layer
Routes for signup and login (NO business logic here - just routing)
"""

from flask import Blueprint, request, jsonify
from services import auth_service

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/signup', methods=['POST'])
def signup():
    """
    Student Signup Endpoint
    POST /api/auth/signup
    Body: { email, password, name }
    """
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['email', 'password', 'name']
    for field in required_fields:
        if not data.get(field):
            return jsonify({
                'success': False,
                'message': f'Missing required field: {field}'
            }), 400
    
    # Delegate to service layer
    result = auth_service.signup_student(
        email=data['email'],
        password=data['password'],
        name=data['name']
    )
    
    if result['success']:
        return jsonify(result), 201
    else:
        return jsonify(result), 400


@auth_bp.route('/signup/institution', methods=['POST'])
def signup_institution():
    """
    Institution Signup Endpoint
    POST /api/auth/signup/institution
    Body: { email, password, name }
    """
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['email', 'password', 'name']
    for field in required_fields:
        if not data.get(field):
            return jsonify({
                'success': False,
                'message': f'Missing required field: {field}'
            }), 400
            
    result = auth_service.signup_institution(
        email=data['email'],
        password=data['password'],
        name=data['name']
    )
    
    if result['success']:
        return jsonify(result), 201
    else:
        return jsonify(result), 400


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login Endpoint (supports all roles)
    POST /api/auth/login
    Body: { email, password, role }
    """
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['email', 'password', 'role']
    for field in required_fields:
        if not data.get(field):
            return jsonify({
                'success': False,
                'message': f'Missing required field: {field}'
            }), 400
    
    # Validate role
    valid_roles = ['student', 'industry', 'institution']
    if data['role'] not in valid_roles:
        return jsonify({
            'success': False,
            'message': f'Invalid role. Must be one of: {", ".join(valid_roles)}'
        }), 400
    
    # Delegate to service layer
    result = auth_service.login_user(
        email=data['email'],
        password=data['password'],
        role=data['role']
    )
    
    if result['success']:
        return jsonify(result), 200
    else:
        return jsonify(result), 401
