


#!/usr/bin/env python3
"""
Insider Threat Detection - Agent Simulator

This script simulates endpoint agents collecting user behavior data
and sending it to the backend ML engine for analysis.
"""
import uvicorn
import requests
import json
import time
import random
import numpy as np
from datetime import datetime, timedelta
from faker import Faker
import os
from dotenv import load_dotenv
import threading
import logging

load_dotenv()

# Configuration
API_URL = os.getenv('API_URL', 'http://localhost:8000')
SIMULATION_SPEED = float(os.getenv('SIMULATION_SPEED', '1.0'))  # 1.0 = real-time, 10.0 = 10x faster
NUM_USERS = int(os.getenv('NUM_USERS', '50'))

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

fake = Faker()

class UserProfile:
    def __init__(self, user_id, username, department, risk_profile='normal'):
        self.user_id = user_id
        self.username = username
        self.department = department
        self.risk_profile = risk_profile
        self.last_login = None
        self.session_active = False
        self.baseline_behavior = self._generate_baseline()
        
    def _generate_baseline(self):
        """Generate baseline behavior patterns for the user"""
        if self.risk_profile == 'high_risk':
            return {
                'login_frequency': random.uniform(0.6, 0.9),
                'file_access_rate': random.uniform(0.5, 0.8),
                'usb_usage_rate': random.uniform(0.7, 0.95),
                'after_hours_rate': random.uniform(0.6, 0.9),
                'network_activity_rate': random.uniform(0.5, 0.8),
                'failed_login_rate': random.uniform(0.3, 0.6),
            }
        elif self.risk_profile == 'suspicious':
            return {
                'login_frequency': random.uniform(0.3, 0.6),
                'file_access_rate': random.uniform(0.3, 0.5),
                'usb_usage_rate': random.uniform(0.2, 0.5),
                'after_hours_rate': random.uniform(0.2, 0.5),
                'network_activity_rate': random.uniform(0.3, 0.5),
                'failed_login_rate': random.uniform(0.1, 0.3),
            }
        else:  # normal
            return {
                'login_frequency': random.uniform(0.05, 0.25),
                'file_access_rate': random.uniform(0.05, 0.2),
                'usb_usage_rate': random.uniform(0.0, 0.1),
                'after_hours_rate': random.uniform(0.0, 0.1),
                'network_activity_rate': random.uniform(0.05, 0.2),
                'failed_login_rate': random.uniform(0.0, 0.05),
            }

class InsiderThreatSimulator:
    def __init__(self):
        self.users = []
        self.running = False
        self._initialize_users()
        
    def _initialize_users(self):
        """Initialize user profiles with different risk levels"""
        departments = ['Engineering', 'Finance', 'HR', 'Marketing', 'Operations', 'Legal']
        
        # Create user profiles with different risk levels
        risk_distribution = {
            'normal': int(NUM_USERS * 0.6),      # 60% normal users
            'suspicious': int(NUM_USERS * 0.25), # 25% suspicious users  
            'high_risk': int(NUM_USERS * 0.15)   # 15% high risk users
        }
        
        user_id = 1
        for risk_profile, count in risk_distribution.items():
            for _ in range(count):
                username = fake.user_name()
                department = random.choice(departments)
                user = UserProfile(f"user_{user_id:03d}", username, department, risk_profile)
                self.users.append(user)
                user_id += 1
        
        logger.info(f"Initialized {len(self.users)} users with risk distribution: {risk_distribution}")
        
        # Initialize statistics tracking
        self.event_stats = {
            'total_events': 0,
            'low_risk_events': 0,    # < 0.3
            'medium_risk_events': 0, # 0.3 - 0.7
            'high_risk_events': 0,   # > 0.7
            'by_user_profile': {
                'normal': {'events': 0, 'avg_risk': 0.0},
                'suspicious': {'events': 0, 'avg_risk': 0.0},
                'high_risk': {'events': 0, 'avg_risk': 0.0}
            }
        }
    
    def _generate_event(self, user):
        """Generate a realistic user behavior event"""
        current_time = datetime.utcnow()
        
        # Determine event type based on user's risk profile and time
        event_types = ['login', 'file_access', 'network_access', 'email_send']
        
        # Add risky events based on user profile with different probabilities
        if user.risk_profile == 'normal':
            # Normal users rarely do risky things
            if random.random() < 0.08:  # 8% chance
                event_types.extend(['usb_insert'])
        elif user.risk_profile == 'suspicious':
            # Suspicious users occasionally do risky things
            if random.random() < 0.35:  # 35% chance
                event_types.extend(['usb_insert', 'bulk_download', 'after_hours_access'])
        else:  # high_risk
            # High-risk users frequently do risky things
            if random.random() < 0.60:  # 60% chance
                event_types.extend(['usb_insert', 'after_hours_access', 'bulk_download'])
        
        event_type = random.choice(event_types)
        
        # Generate event details based on type
        details = self._generate_event_details(event_type, user)
        
        # Calculate risk indicators based on user's baseline and current behavior
        risk_indicators = self._calculate_risk_indicators(user, event_type, current_time)
        
        return {
            'user_id': user.user_id,
            'event_type': event_type,
            'timestamp': current_time.isoformat(),
            'details': details,
            'risk_indicators': risk_indicators
        }
    
    def _generate_event_details(self, event_type, user):
        """Generate realistic event details"""
        details = {}
        
        if event_type == 'login':
            details = {
                'source_ip': fake.ipv4(),
                'user_agent': fake.user_agent(),
                'success': random.choice([True, True, True, False]),  # 75% success rate
                'location': fake.city()
            }
            
        elif event_type == 'file_access':
            file_types = ['.docx', '.xlsx', '.pdf', '.txt', '.pptx']
            details = {
                'file_path': f"/documents/{fake.word()}{random.choice(file_types)}",
                'action': random.choice(['read', 'write', 'copy', 'delete']),
                'file_size': random.randint(1024, 10485760),  # 1KB to 10MB
                'classification': random.choice(['public', 'internal', 'confidential', 'restricted'])
            }
            
        elif event_type == 'network_access':
            details = {
                'destination': fake.url(),
                'protocol': random.choice(['HTTPS', 'HTTP', 'FTP', 'SSH']),
                'bytes_transferred': random.randint(1024, 1048576),
                'duration': random.randint(1, 3600)
            }
            
        elif event_type == 'email_send':
            details = {
                'recipient_count': random.randint(1, 10),
                'has_attachments': random.choice([True, False]),
                'attachment_count': random.randint(0, 5) if details.get('has_attachments') else 0,
                'external_recipients': random.randint(0, 3)
            }
            
        elif event_type == 'usb_insert':
            details = {
                'device_id': fake.uuid4(),
                'device_name': f"USB_{fake.word().upper()}",
                'capacity_gb': random.choice([4, 8, 16, 32, 64, 128]),
                'files_copied': random.randint(0, 100)
            }
            
        elif event_type == 'bulk_download':
            details = {
                'file_count': random.randint(10, 500),
                'total_size_mb': random.randint(100, 5000),
                'file_types': random.sample(['.pdf', '.docx', '.xlsx', '.txt', '.jpg'], k=random.randint(1, 3)),
                'compression_used': random.choice([True, False])
            }
        
        return details
    
    def _calculate_risk_indicators(self, user, event_type, timestamp):
        """Calculate risk indicators based on user behavior patterns"""
        # Base risk from user's profile
        baseline = user.baseline_behavior
        
        # Time-based risk (after hours = higher risk)
        hour = timestamp.hour
        is_after_hours = hour < 7 or hour > 19  # Before 7 AM or after 7 PM
        
        # Different after-hours multipliers based on user profile
        if user.risk_profile == 'normal':
            after_hours_multiplier = 1.2 if is_after_hours else 0.8  # Normal users less active after hours
        elif user.risk_profile == 'suspicious':
            after_hours_multiplier = 1.3 if is_after_hours else 1.0
        else:  # high_risk
            after_hours_multiplier = 1.5 if is_after_hours else 1.1
        
        # Calculate indicators with controlled randomness based on user profile
        if user.risk_profile == 'normal':
            # Normal users have lower, more consistent behavior
            variance_range = (0.7, 1.1)
        elif user.risk_profile == 'suspicious':
            # Suspicious users have moderate variance
            variance_range = (0.8, 1.3)
        else:  # high_risk
            # High-risk users have higher variance
            variance_range = (0.9, 1.5)
        
        risk_indicators = {
            'login_frequency': min(1.0, baseline['login_frequency'] * random.uniform(*variance_range) * after_hours_multiplier),
            'file_access_count': min(1.0, baseline['file_access_rate'] * random.uniform(*variance_range)),
            'usb_usage': min(1.0, baseline['usb_usage_rate'] * random.uniform(*variance_range)) if event_type == 'usb_insert' else baseline['usb_usage_rate'] * 0.1,
            'network_activity': min(1.0, baseline['network_activity_rate'] * random.uniform(*variance_range)),
            'after_hours_activity': min(1.0, baseline['after_hours_rate'] * after_hours_multiplier),
            'failed_logins': min(1.0, baseline['failed_login_rate'] * random.uniform(*variance_range)),
            'data_download_size': self._calculate_download_risk(user, event_type),
            'email_count': self._calculate_email_risk(user, event_type)
        }
        
        # Add occasional anomalies based on user profile
        anomaly_chance = {
            'normal': 0.10,      # 10% chance for normal users
            'suspicious': 0.25,  # 25% chance for suspicious users
            'high_risk': 0.50    # 50% chance for high-risk users
        }
        
        if random.random() < anomaly_chance[user.risk_profile]:
            # Randomly spike 1-2 indicators for normal, 2-3 for others
            max_spikes = 2 if user.risk_profile == 'normal' else 3
            spike_count = random.randint(1, max_spikes)
            spike_indicators = random.sample(list(risk_indicators.keys()), k=spike_count)
            
            for indicator in spike_indicators:
                if user.risk_profile == 'normal':
                    spike_multiplier = random.uniform(1.5, 2.2)  # More noticeable spikes for normal users
                elif user.risk_profile == 'suspicious':
                    spike_multiplier = random.uniform(2.0, 3.0)  # Significant spikes for suspicious users
                else:  # high_risk
                    spike_multiplier = random.uniform(2.5, 4.0)  # Major spikes for high-risk users
                
                risk_indicators[indicator] = min(1.0, risk_indicators[indicator] * spike_multiplier)
        
        return risk_indicators
    
    def _calculate_download_risk(self, user, event_type):
        """Calculate data download risk based on event type and user profile"""
        if event_type in ['bulk_download', 'file_access']:
            if user.risk_profile == 'normal':
                return random.uniform(0.0, 0.3)
            elif user.risk_profile == 'suspicious':
                return random.uniform(0.1, 0.5)
            else:  # high_risk
                return random.uniform(0.2, 0.8)
        else:
            return random.uniform(0.0, 0.1)
    
    def _calculate_email_risk(self, user, event_type):
        """Calculate email activity risk based on event type and user profile"""
        if event_type == 'email_send':
            if user.risk_profile == 'normal':
                return random.uniform(0.05, 0.3)
            elif user.risk_profile == 'suspicious':
                return random.uniform(0.15, 0.5)
            else:  # high_risk
                return random.uniform(0.25, 0.7)
        else:
            return random.uniform(0.0, 0.1)
    
    def _send_event_to_backend(self, event):
        """Send event to the backend API"""
        try:
            response = requests.post(
                f"{API_URL}/api/events",
                json=event,
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                risk_score = result.get('risk_score', 0.0)
                
                # Update statistics
                self._update_event_stats(event, risk_score)
                
                logger.info(f"Event sent for {event['user_id']}: {event['event_type']} - Risk Score: {risk_score:.3f}")
                return True
            else:
                logger.error(f"Failed to send event: {response.status_code} - {response.text}")
                return False
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Error sending event to backend: {e}")
            return False
    
    def _update_event_stats(self, event, risk_score):
        """Update event statistics for monitoring"""
        # Find user profile for this event
        user_profile = None
        for user in self.users:
            if user.user_id == event['user_id']:
                user_profile = user.risk_profile
                break
        
        if user_profile:
            self.event_stats['total_events'] += 1
            
            # Categorize by risk level
            if risk_score < 0.3:
                self.event_stats['low_risk_events'] += 1
            elif risk_score < 0.7:
                self.event_stats['medium_risk_events'] += 1
            else:
                self.event_stats['high_risk_events'] += 1
            
            # Update user profile statistics
            profile_stats = self.event_stats['by_user_profile'][user_profile]
            profile_stats['events'] += 1
            # Running average
            profile_stats['avg_risk'] = (profile_stats['avg_risk'] * (profile_stats['events'] - 1) + risk_score) / profile_stats['events']
    
    def print_statistics(self):
        """Print current simulation statistics"""
        total = self.event_stats['total_events']
        if total == 0:
            logger.info("No events generated yet")
            return
        
        low_pct = (self.event_stats['low_risk_events'] / total) * 100
        med_pct = (self.event_stats['medium_risk_events'] / total) * 100
        high_pct = (self.event_stats['high_risk_events'] / total) * 100
        
        logger.info("=" * 60)
        logger.info("EVENT DISTRIBUTION STATISTICS")
        logger.info("=" * 60)
        logger.info(f"Total Events Generated: {total}")
        logger.info(f"Low Risk Events (<0.3):    {self.event_stats['low_risk_events']:4d} ({low_pct:5.1f}%)")
        logger.info(f"Medium Risk Events (0.3-0.7): {self.event_stats['medium_risk_events']:4d} ({med_pct:5.1f}%)")
        logger.info(f"High Risk Events (>0.7):   {self.event_stats['high_risk_events']:4d} ({high_pct:5.1f}%)")
        logger.info("-" * 60)
        
        for profile, stats in self.event_stats['by_user_profile'].items():
            if stats['events'] > 0:
                profile_pct = (stats['events'] / total) * 100
                logger.info(f"{profile.upper():10s}: {stats['events']:4d} events ({profile_pct:5.1f}%) - Avg Risk: {stats['avg_risk']:.3f}")
        
        logger.info("=" * 60)
    
    def _simulate_user_activity(self, user):
        """Simulate activity for a specific user"""
        while self.running:
            try:
                # Generate events at different rates based on user profile
                if user.risk_profile == 'high_risk':
                    event_probability = 0.8
                    sleep_time = random.uniform(5, 15) / SIMULATION_SPEED
                elif user.risk_profile == 'suspicious':
                    event_probability = 0.5
                    sleep_time = random.uniform(10, 30) / SIMULATION_SPEED
                else:
                    event_probability = 0.3
                    sleep_time = random.uniform(30, 120) / SIMULATION_SPEED
                
                if random.random() < event_probability:
                    event = self._generate_event(user)
                    self._send_event_to_backend(event)
                
                time.sleep(sleep_time)
                
            except Exception as e:
                logger.error(f"Error in user activity simulation for {user.user_id}: {e}")
                time.sleep(5)  # Brief pause before retrying
    
    def start_simulation(self):
        """Start the simulation with multiple user threads"""
        logger.info("Starting Insider Threat Simulation...")
        self.running = True
        
        # Start a thread for each user
        threads = []
        for user in self.users:
            thread = threading.Thread(target=self._simulate_user_activity, args=(user,))
            thread.daemon = True
            thread.start()
            threads.append(thread)
        
        logger.info(f"Started simulation with {len(threads)} user threads")
        
        try:
            # Keep the main thread alive and print stats periodically
            stats_counter = 0
            while self.running:
                time.sleep(1)
                stats_counter += 1
                
                # Print statistics every 60 seconds
                if stats_counter >= 60:
                    self.print_statistics()
                    stats_counter = 0
                    
        except KeyboardInterrupt:
            logger.info("Received interrupt signal, stopping simulation...")
            self.print_statistics()  # Print final stats
            self.stop_simulation()
    
    def stop_simulation(self):
        """Stop the simulation"""
        self.running = False
        logger.info("Simulation stopped")
    
    def print_user_summary(self):
        """Print summary of simulated users"""
        risk_counts = {'normal': 0, 'suspicious': 0, 'high_risk': 0}
        dept_counts = {}
        
        for user in self.users:
            risk_counts[user.risk_profile] += 1
            dept_counts[user.department] = dept_counts.get(user.department, 0) + 1
        
        logger.info("=== User Simulation Summary ===")
        logger.info(f"Total Users: {len(self.users)}")
        logger.info(f"Risk Distribution: {risk_counts}")
        logger.info(f"Department Distribution: {dept_counts}")
        logger.info("===============================")

def main():
    """Main function to run the simulator"""
    simulator = InsiderThreatSimulator()
    simulator.print_user_summary()
    
    try:
        simulator.start_simulation()
    except KeyboardInterrupt:
        logger.info("Simulation interrupted by user")
    finally:
        simulator.stop_simulation()

if __name__ == "__main__":
    main()
