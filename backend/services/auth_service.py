"""
Authentication Service - Business Layer
Contains all authentication business logic
"""

import random
import bcrypt
import jwt
from datetime import datetime, timedelta
from config import Config
from persistence import student_repository


def generate_mock_otp():
    """Generate a 6-digit mock OTP for identity verification"""
    return str(random.randint(100000, 999999))


def hash_password(password):
    """Hash a password using bcrypt"""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt)


def verify_password(password, password_hash):
    """Verify a password against its hash"""
    if isinstance(password_hash, str):
        password_hash = password_hash.encode('utf-8')
    return bcrypt.checkpw(password.encode('utf-8'), password_hash)


def generate_jwt_token(user_id, email, role):
    """Generate a JWT token for session management"""
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role,
        'exp': datetime.utcnow() + timedelta(hours=Config.JWT_EXPIRATION_HOURS),
        'iat': datetime.utcnow()
    }
    return jwt.encode(payload, Config.JWT_SECRET, algorithm='HS256')


def decode_jwt_token(token):
    """Decode and validate a JWT token"""
    try:
        payload = jwt.decode(token, Config.JWT_SECRET, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def signup_student(email, password, name):
    """
    Register a new student with mock identity verification (F7)
    
    Args:
        email: Student's email
        password: Plain text password
        name: Student's name
    
    Returns:
        Dict with success status and message
    """
    print(f"\n[Auth Service] Signup attempt for: {email}")
    
    try:
        # Check if student already exists
        existing_student = student_repository.find_student_by_email(email)
        if existing_student:
            # Check if it's a corrupted record (missing password)
            if 'password' not in existing_student:
                print(f"[Auth Service] Found corrupted record for {email}. Allowing re-registration.")
                # We'll just proceed to create a new one (or update if we had an update method, but create is fine as it inserts new)
                # Ideally we should delete the old one first to avoid duplicates if email isn't unique index
                # But student_repository.create_student inserts a NEW document.
                # Let's try to delete the old one first.
                from persistence.database import get_collection
                get_collection('students').delete_one({'email': email})
            else:
                print(f"[Auth Service] Email already registered: {email}")
                return {
                    'success': False,
                    'message': 'Email already registered'
                }
        
        # Hash the password
        password_hash = hash_password(password)
        
        # Create the student in the database
        student_id = student_repository.create_student(email, password_hash, name)
        print(f"[Auth Service] Student created with ID: {student_id}")
        
        # F7: Simulate Identity Verification with mock OTP
        mock_otp = generate_mock_otp()
        print("=" * 60)
        print("F7 - IDENTITY VERIFICATION (Mock OTP)")
        print(f"  Student: {name} ({email})")
        print(f"  OTP Code: {mock_otp}")
        print("  Note: In production, this OTP would be sent via SMS/Email")
        print("=" * 60)
        
        return {
            'success': True,
            'message': 'Student registered successfully. OTP sent for verification.',
            'student_id': student_id
        }
    except Exception as e:
        print(f"[Auth Service] ERROR during signup: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            'success': False,
            'message': f'Registration failed: {str(e)}'
        }


def signup_institution(email, password, name):
    """
    Register a new institution
    """
    from persistence import institution_repository
    
    # Check if exists
    existing = institution_repository.find_institution_by_email(email)
    if existing:
        return {'success': False, 'message': 'Email already registered'}
        
    password_hash = hash_password(password)
    inst_id = institution_repository.create_institution(name, email, password_hash)
    
    return {
        'success': True,
        'message': 'Institution registered successfully',
        'institution_id': inst_id
    }


def login_user(email, password, role):
    """
    Authenticate a user and return JWT token
    
    Args:
        email: User's email
        password: Plain text password
        role: User role (student, industry, institution)
    
    Returns:
        Dict with success status, token, and user data
    """
    # For Industry role, allow generic login (dummy implementation)
    if role == 'industry':
        # Generate a dummy token for non-student roles
        dummy_token = generate_jwt_token(
            user_id=f"dummy_{role}_user",
            email=email,
            role=role
        )
        return {
            'success': True,
            'message': f'Logged in as {role} (demo mode)',
            'token': dummy_token,
            'user': {
                'id': f"dummy_{role}_user",
                'email': email,
                'name': f"Demo {role.capitalize()} User",
                'role': role
            }
        }
        
    # For Institution role, verify against database
    if role == 'institution':
        from persistence import institution_repository
        inst = institution_repository.find_institution_by_email(email)
        
        if not inst or not verify_password(password, inst['password']):
             return {'success': False, 'message': 'Invalid email or password'}
             
        token = generate_jwt_token(inst['_id'], inst['email'], 'institution')
        return {
            'success': True,
            'message': 'Login successful',
            'token': token,
            'user': {
                'id': inst['_id'],
                'email': inst['email'],
                'name': inst['name'],
                'role': 'institution'
            }
        }
    
    # For Student role, verify against database
    student = student_repository.find_student_by_email(email)
    
    if not student:
        return {
            'success': False,
            'message': 'Invalid email or password'
        }
    
    # Check if password field exists (handle corrupted data)
    if 'password' not in student:
        print(f"[Auth Service] CRITICAL: Student record missing password field: {email}")
        return {
            'success': False,
            'message': 'Account corrupted. Please contact support or try signing up again.'
        }
    
    # Verify password
    if not verify_password(password, student['password']):
        return {
            'success': False,
            'message': 'Invalid email or password'
        }
    
    # Generate JWT token
    token = generate_jwt_token(
        user_id=student['_id'],
        email=student['email'],
        role='student'
    )
    
    return {
        'success': True,
        'message': 'Login successful',
        'token': token,
        'user': {
            'id': student['_id'],
            'email': student['email'],
            'name': student['name'],
            'role': 'student'
        }
    }
