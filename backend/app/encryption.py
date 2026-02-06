"""
Data encryption and privacy utilities for insider threat detection system.
"""

from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import base64
import os
import hashlib
import secrets
from typing import Dict, Any, Optional
import json
import bcrypt

class DataEncryption:
    """Handle data encryption and decryption"""
    
    def __init__(self, encryption_key: Optional[str] = None):
        if encryption_key:
            self.key = encryption_key.encode()
        else:
            self.key = os.getenv('ENCRYPTION_KEY', self._generate_key()).encode()
        
        # Derive a Fernet key from the provided key
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=b'insider_threat_salt',  # In production, use a random salt
            iterations=100000,
        )
        key = base64.urlsafe_b64encode(kdf.derive(self.key))
        self.fernet = Fernet(key)
    
    @staticmethod
    def _generate_key() -> str:
        """Generate a new encryption key"""
        return secrets.token_urlsafe(32)
    
    def encrypt_data(self, data: str) -> str:
        """Encrypt sensitive data"""
        try:
            encrypted = self.fernet.encrypt(data.encode())
            return base64.urlsafe_b64encode(encrypted).decode()
        except Exception as e:
            raise ValueError(f"Encryption failed: {e}")
    
    def decrypt_data(self, encrypted_data: str) -> str:
        """Decrypt sensitive data"""
        try:
            decoded = base64.urlsafe_b64decode(encrypted_data.encode())
            decrypted = self.fernet.decrypt(decoded)
            return decrypted.decode()
        except Exception as e:
            raise ValueError(f"Decryption failed: {e}")
    
    def encrypt_json(self, data: Dict[Any, Any]) -> str:
        """Encrypt JSON data"""
        json_str = json.dumps(data)
        return self.encrypt_data(json_str)
    
    def decrypt_json(self, encrypted_data: str) -> Dict[Any, Any]:
        """Decrypt JSON data"""
        json_str = self.decrypt_data(encrypted_data)
        return json.loads(json_str)

class PrivacyPreservation:
    """Handle privacy-preserving operations"""
    
    @staticmethod
    def anonymize_user_id(user_id: str, salt: Optional[str] = None) -> str:
        """Create anonymized user identifier"""
        if salt is None:
            salt = os.getenv('USER_ID_SALT', 'default_salt')
        
        # Use SHA-256 hash for anonymization
        hash_input = f"{user_id}:{salt}".encode()
        hashed = hashlib.sha256(hash_input).hexdigest()
        return f"anon_{hashed[:16]}"  # Use first 16 chars for readability
    
    @staticmethod
    def hash_sensitive_field(field_value: str, salt: Optional[str] = None) -> str:
        """Hash sensitive fields for storage"""
        if salt is None:
            salt = secrets.token_hex(16)
        
        # Use bcrypt for secure hashing
        salt_bytes = salt.encode()
        hashed = bcrypt.hashpw(field_value.encode(), bcrypt.gensalt())
        return base64.urlsafe_b64encode(hashed).decode()
    
    @staticmethod
    def add_noise_to_metrics(value: float, noise_scale: float = 0.1) -> float:
        """Add differential privacy noise to metrics"""
        # Add Laplacian noise for differential privacy
        noise = secrets.SystemRandom().gauss(0, noise_scale)
        return max(0.0, min(1.0, value + noise))  # Clamp to [0, 1]
    
    @staticmethod
    def sanitize_event_details(details: Dict[str, Any]) -> Dict[str, Any]:
        """Remove or hash personally identifiable information from event details"""
        sensitive_fields = ['ip_address', 'file_path', 'user_agent', 'email', 'phone']
        
        sanitized = {}
        for key, value in details.items():
            if key.lower() in sensitive_fields:
                # Hash sensitive fields
                if isinstance(value, str):
                    sanitized[key] = PrivacyPreservation.hash_sensitive_field(value)
                else:
                    sanitized[key] = "[REDACTED]"
            elif key.lower() in ['source_ip', 'destination']:
                # Anonymize IP addresses
                if isinstance(value, str) and '.' in value:
                    # Keep only first two octets for IP addresses
                    parts = value.split('.')
                    if len(parts) == 4:
                        sanitized[key] = f"{parts[0]}.{parts[1]}.*.* "
                    else:
                        sanitized[key] = value
                else:
                    sanitized[key] = value
            else:
                sanitized[key] = value
        
        return sanitized

class SecureDataHandler:
    """Main class for handling secure data operations"""
    
    def __init__(self):
        self.encryption = DataEncryption()
        self.privacy = PrivacyPreservation()
    
    def secure_store_event(self, event_data: Dict[str, Any]) -> Dict[str, Any]:
        """Securely store event data with privacy preservation"""
        # Anonymize user ID
        if 'user_id' in event_data:
            event_data['original_user_id'] = self.encryption.encrypt_data(event_data['user_id'])
            event_data['user_id'] = self.privacy.anonymize_user_id(event_data['user_id'])
        
        # Sanitize event details
        if 'details' in event_data:
            event_data['details'] = self.privacy.sanitize_event_details(event_data['details'])
        
        # Add noise to risk indicators for differential privacy
        if 'risk_indicators' in event_data:
            for key, value in event_data['risk_indicators'].items():
                if isinstance(value, (int, float)):
                    event_data['risk_indicators'][key] = self.privacy.add_noise_to_metrics(float(value))
        
        return event_data
    
    def secure_retrieve_event(self, stored_event: Dict[str, Any]) -> Dict[str, Any]:
        """Securely retrieve and decrypt event data"""
        # Decrypt original user ID if needed
        if 'original_user_id' in stored_event:
            try:
                stored_event['decrypted_user_id'] = self.encryption.decrypt_data(stored_event['original_user_id'])
            except ValueError:
                # Handle decryption failure gracefully
                stored_event['decrypted_user_id'] = "[DECRYPTION_FAILED]"
        
        return stored_event
    
    def encrypt_user_profile(self, profile: Dict[str, Any]) -> Dict[str, Any]:
        """Encrypt sensitive user profile data"""
        sensitive_fields = ['email', 'full_name', 'phone', 'address']
        
        for field in sensitive_fields:
            if field in profile and profile[field]:
                profile[f"encrypted_{field}"] = self.encryption.encrypt_data(str(profile[field]))
                del profile[field]  # Remove plaintext version
        
        return profile
    
    def get_privacy_compliant_user_data(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Return privacy-compliant version of user data for API responses"""
        # Remove or anonymize sensitive fields
        safe_fields = ['user_id', 'username', 'department', 'risk_score', 'last_activity', 'created_at']
        
        compliant_data = {}
        for field in safe_fields:
            if field in user_data:
                compliant_data[field] = user_data[field]
        
        return compliant_data

# Global instance for use across the application
secure_handler = SecureDataHandler()
