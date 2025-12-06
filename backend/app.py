"""
National Skills Database - TA-1 Stakeholder Portals
Flask Application Entry Point

Architecture: N-Tier Layered
- Presentation Layer: controllers/
- Business Layer: services/
- Persistence Layer: persistence/
"""

from flask import Flask
from flask_cors import CORS

# Import blueprints from controllers
from controllers.auth_controller import auth_bp
from controllers.student_controller import student_bp
from controllers.industry_controller import industry_bp
from controllers.institution_controller import institution_bp


def create_app():
    """Application factory pattern"""
    app = Flask(__name__)
    
    # Enable CORS for frontend communication - Allow all origins
    CORS(app, resources={
        r"/api/*": {
            "origins": "*",
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Register blueprints (controllers)
    app.register_blueprint(auth_bp)
    app.register_blueprint(student_bp)
    app.register_blueprint(industry_bp)
    app.register_blueprint(institution_bp)
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return {'status': 'healthy', 'service': 'National Skills Database API'}, 200
    
    return app


if __name__ == '__main__':
    print("=" * 60)
    print("National Skills Database - TA-1 Stakeholder Portals")
    print("N-Tier Layered Architecture")
    print("=" * 60)
    print("\nStarting Flask server...")
    print("API running at: http://localhost:5000")
    print("\nEndpoints:")
    print("  POST /api/auth/signup      - Student signup")
    print("  POST /api/auth/login       - Login (all roles)")
    print("  GET  /api/student/profile  - Get student profile")
    print("  GET  /api/student/skills   - Get skills")
    print("  POST /api/student/skills   - Add skill (F8)")
    print("  GET  /api/student/privacy  - Get privacy settings")
    print("  PUT  /api/student/privacy  - Update privacy (F9)")
    print("  GET  /api/industry/dashboard   - Industry (dummy)")
    print("  GET  /api/institution/dashboard - Institution (dummy)")
    print("\n" + "=" * 60)
    
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)
