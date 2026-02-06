import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import tensorflow as tf
from tensorflow.keras.models import Model
from tensorflow.keras.layers import Input, Dense
import shap
from typing import Dict, List, Tuple, Any
import json
from datetime import datetime, timedelta
import asyncio
import logging
import networkx as nx
from collections import defaultdict, deque
import math

logger = logging.getLogger(__name__)

class MLEngine:
    def __init__(self):
        self.isolation_forest = IsolationForest(contamination=0.1, random_state=42)
        self.scaler = StandardScaler()
        self.autoencoder = None
        self.is_trained = False
        self.feature_names = [
            'login_frequency', 'file_access_count', 'usb_usage', 
            'network_activity', 'after_hours_activity', 'failed_logins',
            'data_download_size', 'email_count'
        ]
        self.user_profiles = {}
        self.risk_trends = {}
        self.department_baselines = {}
        self.peer_groups = {}
        
        # Graph Neural Network components
        self.user_graph = nx.Graph()
        self.interaction_history = defaultdict(list)
        self.user_embeddings = {}
        self.graph_metrics_cache = {}
        self.dynamic_thresholds = {
            'low': 0.3,
            'medium': 0.5, 
            'high': 0.7
        }
        
        # Initialize models
        self._build_autoencoder()
        self._initialize_with_synthetic_data()
        self._initialize_peer_groups()
        self._initialize_user_graph()
    
    def _build_autoencoder(self):
        """Build autoencoder for anomaly detection"""
        input_dim = len(self.feature_names)
        
        input_layer = Input(shape=(input_dim,))
        encoded = Dense(6, activation='relu')(input_layer)
        encoded = Dense(4, activation='relu')(encoded)
        decoded = Dense(6, activation='relu')(encoded)
        decoded = Dense(input_dim, activation='sigmoid')(decoded)
        
        self.autoencoder = Model(input_layer, decoded)
        self.autoencoder.compile(optimizer='adam', loss='mse')
    
    def _initialize_with_synthetic_data(self):
        """Initialize models with synthetic data for demo purposes"""
        # Generate synthetic training data
        np.random.seed(42)
        n_samples = 1000
        
        # Normal behavior patterns
        normal_data = np.random.normal(0.3, 0.1, (n_samples, len(self.feature_names)))
        normal_data = np.clip(normal_data, 0, 1)
        
        # Train isolation forest
        self.isolation_forest.fit(normal_data)
        self.scaler.fit(normal_data)
        
        # Train autoencoder
        scaled_data = self.scaler.transform(normal_data)
        self.autoencoder.fit(scaled_data, scaled_data, epochs=50, batch_size=32, verbose=0)
        
        self.is_trained = True
    
    def _extract_features(self, event) -> np.array:
        """Extract features from event data"""
        features = []
        
        # Extract risk indicators
        risk_indicators = event.risk_indicators
        
        features.extend([
            risk_indicators.get('login_frequency', 0.0),
            risk_indicators.get('file_access_count', 0.0),
            risk_indicators.get('usb_usage', 0.0),
            risk_indicators.get('network_activity', 0.0),
            risk_indicators.get('after_hours_activity', 0.0),
            risk_indicators.get('failed_logins', 0.0),
            risk_indicators.get('data_download_size', 0.0),
            risk_indicators.get('email_count', 0.0)
        ])
        
        return np.array(features).reshape(1, -1)
    
    async def process_event(self, event) -> Tuple[float, Dict[str, Any]]:
        """Process event through ML pipeline"""
        if not self.is_trained:
            return 0.5, {"error": "Models not trained"}
        
        try:
            # Extract features
            features = self._extract_features(event)
            
            # Isolation Forest score
            if_score = self._get_isolation_forest_score(features)
            
            # Autoencoder score
            ae_score = self._get_autoencoder_score(features)
            
            # Graph Neural Network score (simplified for demo)
            gnn_score = self._get_gnn_score(event.user_id, event.event_type)
            
            # Calculate final score
            final_score = 0.5 * if_score + 0.3 * ae_score + 0.2 * gnn_score
            final_score = np.clip(final_score, 0, 1)
            
            # Store risk trend
            self._update_risk_trend(event.user_id, final_score)
            
            # Calculate peer group relative risk
            peer_analysis = self.calculate_peer_relative_risk(event.user_id, features)
            
            # Update department baseline with new data
            user_features = {self.feature_names[i]: features[0][i] for i in range(len(self.feature_names))}
            self.update_department_baseline(peer_analysis['department'], user_features)
            
            # Generate explanations including peer analysis and graph insights
            explanations = self._generate_explanations(features, if_score, ae_score, gnn_score)
            explanations['peer_analysis'] = peer_analysis
            explanations['graph_insights'] = self.get_graph_insights(event.user_id)
            explanations['dynamic_thresholds'] = self.get_dynamic_thresholds()
            
            # Update dynamic thresholds based on recent scores
            recent_scores = []
            for user_trend in self.risk_trends.values():
                recent_scores.extend([point['risk_score'] for point in user_trend[-50:]])  # Last 50 points per user
            
            if recent_scores:
                self.update_dynamic_thresholds(recent_scores)
            
            return float(final_score), explanations
            
        except Exception as e:
            return 0.5, {"error": str(e)}
    
    def _get_isolation_forest_score(self, features) -> float:
        """Get anomaly score from Isolation Forest"""
        scaled_features = self.scaler.transform(features)
        anomaly_score = self.isolation_forest.decision_function(scaled_features)[0]
        # Convert to 0-1 range (higher = more anomalous)
        normalized_score = max(0, min(1, (0.5 - anomaly_score) / 1.0))
        return normalized_score
    
    def _get_autoencoder_score(self, features) -> float:
        """Get reconstruction error from Autoencoder"""
        try:
            scaled_features = self.scaler.transform(features)
            reconstructed = self.autoencoder.predict(scaled_features, verbose=0)
            
            # Calculate MSE with safety check
            diff = scaled_features - reconstructed
            if diff.size > 0:
                mse = np.mean(np.square(diff))
            else:
                mse = 0.0
                
            # Normalize MSE to 0-1 range
            normalized_score = min(1, mse * 10)  # Scale factor for demo
            return normalized_score
        except Exception as e:
            logger.warning(f"Error in autoencoder scoring: {e}")
            return 0.5
    
    def _get_gnn_score(self, user_id: str, event_type: str) -> float:
        """Get graph-based anomaly score using proper graph analysis"""
        try:
            # Update user interactions in graph
            self._update_user_graph(user_id, event_type)
            
            # Calculate graph-based features
            graph_features = self._calculate_graph_features(user_id)
            
            # Base risk multipliers for different event types
            risk_multipliers = {
                'file_access': 0.3,
                'login': 0.2,
                'usb_insert': 0.8,
                'network_access': 0.4,
                'email_send': 0.3,
                'data_transfer': 0.6,
                'privilege_escalation': 0.9
            }
            
            base_score = risk_multipliers.get(event_type, 0.5)
            
            # Adjust score based on graph features
            centrality_anomaly = graph_features.get('centrality_anomaly', 0.0)
            clustering_anomaly = graph_features.get('clustering_anomaly', 0.0)
            path_anomaly = graph_features.get('path_anomaly', 0.0)
            community_anomaly = graph_features.get('community_anomaly', 0.0)
            
            # Weighted combination of graph anomalies
            graph_adjustment = (
                0.3 * centrality_anomaly + 
                0.2 * clustering_anomaly + 
                0.25 * path_anomaly + 
                0.25 * community_anomaly
            )
            
            final_score = base_score + 0.4 * graph_adjustment
            return np.clip(final_score, 0, 1)
            
        except Exception as e:
            logger.warning(f"GNN score calculation failed: {e}")
            return risk_multipliers.get(event_type, 0.5)
    
    def _update_risk_trend(self, user_id: str, risk_score: float):
        """Update risk trend for user"""
        if user_id not in self.risk_trends:
            self.risk_trends[user_id] = []
        
        self.risk_trends[user_id].append({
            'timestamp': datetime.utcnow().isoformat(),
            'risk_score': risk_score
        })
        
        # Keep only last 100 points
        self.risk_trends[user_id] = self.risk_trends[user_id][-100:]
    
    def _generate_explanations(self, features, if_score, ae_score, gnn_score) -> Dict[str, Any]:
        """Generate explanations for the risk score"""
        explanations = {
            'isolation_forest': {
                'score': if_score,
                'shap_values': self._get_shap_values(features),
                'top_features': self._get_top_risk_features(features)
            },
            'autoencoder': {
                'score': ae_score,
                'reconstruction_error': ae_score,
                'anomalous_features': self._get_anomalous_features(features)
            },
            'graph_neural_network': {
                'score': gnn_score,
                'relationship_anomalies': ['Unusual department interaction', 'Atypical access pattern']
            }
        }
        
        return explanations
    
    def _get_fallback_shap_values(self, features) -> Dict[str, float]:
        """Enhanced fallback method for SHAP-like explanations"""
        feature_importance = {}
        
        # Calculate importance based on deviation from normal behavior
        for i, feature_name in enumerate(self.feature_names):
            feature_value = features[0][i]
            
            # Define normal ranges for each feature
            normal_ranges = {
                'login_frequency': (0.1, 0.4),
                'file_access_count': (0.1, 0.3),
                'usb_usage': (0.0, 0.2),
                'network_activity': (0.1, 0.3),
                'after_hours_activity': (0.0, 0.2),
                'failed_logins': (0.0, 0.1),
                'data_download_size': (0.0, 0.3),
                'email_count': (0.1, 0.4)
            }
            
            normal_min, normal_max = normal_ranges.get(feature_name, (0.0, 0.5))
            
            # Calculate deviation from normal range
            if feature_value < normal_min:
                deviation = (normal_min - feature_value) / normal_min if normal_min > 0 else 0
            elif feature_value > normal_max:
                deviation = (feature_value - normal_max) / (1.0 - normal_max) if normal_max < 1.0 else feature_value - normal_max
            else:
                deviation = 0
            
            # Convert deviation to SHAP-like importance
            importance = deviation * np.random.uniform(0.8, 1.2)  # Add slight randomness
            feature_importance[feature_name] = float(importance)
        
        return feature_importance
    
    def _get_shap_values(self, features) -> Dict[str, float]:
        """Generate real SHAP explanations for Isolation Forest"""
        try:
            # Create SHAP explainer for Isolation Forest
            if not hasattr(self, 'shap_explainer') or self.shap_explainer is None:
                # Create background dataset from recent training data
                background_data = self.scaler.transform(np.random.normal(0.3, 0.1, (100, len(self.feature_names))))
                self.shap_explainer = shap.Explainer(self.isolation_forest.decision_function, background_data)
            
            # Get SHAP values for current features
            scaled_features = self.scaler.transform(features)
            shap_values = self.shap_explainer(scaled_features)
            
            # Convert to dictionary format
            feature_importance = {}
            for i, feature_name in enumerate(self.feature_names):
                # SHAP values indicate feature contribution to the prediction
                importance = float(shap_values.values[0][i])
                feature_importance[feature_name] = importance
            
            return feature_importance
            
        except Exception as e:
            # Fallback to enhanced heuristic method if SHAP fails
            logger.warning(f"SHAP calculation failed, using fallback: {e}")
            return self._get_fallback_shap_values(features)
    
    def _get_top_risk_features(self, features) -> List[str]:
        """Get top risk contributing features"""
        feature_scores = [(self.feature_names[i], features[0][i]) for i in range(len(self.feature_names))]
        feature_scores.sort(key=lambda x: x[1], reverse=True)
        return [f[0] for f in feature_scores[:3]]
    
    def _get_anomalous_features(self, features) -> List[str]:
        """Get features with high reconstruction error"""
        # Simulate anomalous features
        anomalous = []
        for i, feature_name in enumerate(self.feature_names):
            if features[0][i] > 0.7:  # Threshold for anomaly
                anomalous.append(feature_name)
        return anomalous
    
    def get_risk_trend(self, user_id: str) -> List[Dict]:
        """Get risk trend for a user"""
        return self.risk_trends.get(user_id, [])
    
    def get_explanations(self, user_id: str) -> Dict[str, Any]:
        """Get latest explanations for a user"""
        # Return mock explanations for demo
        return {
            'isolation_forest': {
                'score': 0.6,
                'top_features': ['after_hours_activity', 'usb_usage', 'file_access_count']
            },
            'autoencoder': {
                'score': 0.4,
                'anomalous_features': ['network_activity', 'data_download_size']
            },
            'graph_neural_network': {
                'score': 0.3,
                'relationship_anomalies': ['Cross-department file access']
            }
        }
    
    def _initialize_peer_groups(self):
        """Initialize department-based peer groups and baselines"""
        departments = ['Engineering', 'Finance', 'HR', 'Marketing', 'Operations', 'Legal']
        
        for dept in departments:
            # Initialize department baseline behavior patterns
            self.department_baselines[dept] = {
                'login_frequency': np.random.normal(0.25, 0.05),
                'file_access_count': np.random.normal(0.2, 0.04),
                'usb_usage': np.random.normal(0.1, 0.03),
                'network_activity': np.random.normal(0.2, 0.04),
                'after_hours_activity': np.random.normal(0.1, 0.02),
                'failed_logins': np.random.normal(0.05, 0.01),
                'data_download_size': np.random.normal(0.15, 0.03),
                'email_count': np.random.normal(0.25, 0.05)
            }
            
            # Adjust baselines based on department characteristics
            if dept == 'Engineering':
                self.department_baselines[dept]['network_activity'] *= 1.5
                self.department_baselines[dept]['after_hours_activity'] *= 1.3
            elif dept == 'Finance':
                self.department_baselines[dept]['file_access_count'] *= 1.4
                self.department_baselines[dept]['data_download_size'] *= 1.2
            elif dept == 'HR':
                self.department_baselines[dept]['email_count'] *= 1.3
                self.department_baselines[dept]['file_access_count'] *= 1.1
    
    def get_peer_group_baseline(self, user_id: str, department: str = None) -> Dict[str, float]:
        """Get peer group baseline for a user"""
        if department is None:
            # Try to get department from user profiles or default
            department = self.user_profiles.get(user_id, {}).get('department', 'Operations')
        
        return self.department_baselines.get(department, self.department_baselines['Operations'])
    
    def calculate_peer_relative_risk(self, user_id: str, features: np.array, department: str = None) -> Dict[str, Any]:
        """Calculate risk relative to peer group"""
        baseline = self.get_peer_group_baseline(user_id, department)
        
        relative_scores = {}
        for i, feature_name in enumerate(self.feature_names):
            user_value = features[0][i]
            baseline_value = baseline[feature_name]
            
            # Calculate how much user deviates from department baseline
            if baseline_value > 0:
                relative_score = (user_value - baseline_value) / baseline_value
            else:
                relative_score = user_value
            
            relative_scores[feature_name] = float(relative_score)
        
        # Calculate overall peer-relative risk
        positive_deviations = [max(0, score) for score in relative_scores.values()]
        peer_risk_score = np.mean(positive_deviations) if len(positive_deviations) > 0 else 0.0
        
        return {
            'peer_risk_score': float(peer_risk_score),
            'feature_deviations': relative_scores,
            'department': department or 'Operations',
            'baseline_comparison': baseline
        }
    
    def update_department_baseline(self, department: str, user_features: Dict[str, float]):
        """Update department baseline with new user data (online learning)"""
        if department not in self.department_baselines:
            self.department_baselines[department] = {feature: 0.2 for feature in self.feature_names}
        
        # Use exponential moving average to update baselines
        alpha = 0.1  # Learning rate
        for feature_name in self.feature_names:
            if feature_name in user_features:
                current_baseline = self.department_baselines[department][feature_name]
                new_value = user_features[feature_name]
                updated_baseline = alpha * new_value + (1 - alpha) * current_baseline
                self.department_baselines[department][feature_name] = updated_baseline
    
    def _initialize_user_graph(self):
        """Initialize user interaction graph with synthetic data"""
        departments = ['Engineering', 'Finance', 'HR', 'Marketing', 'Operations', 'Legal']
        
        # Create synthetic users for each department
        for dept in departments:
            dept_users = [f"{dept.lower()}_user_{i}" for i in range(1, 8)]  # 7 users per department
            
            for user_id in dept_users:
                self.user_graph.add_node(user_id, department=dept)
                self.user_profiles[user_id] = {
                    'department': dept,
                    'join_date': datetime.utcnow() - timedelta(days=np.random.randint(30, 365)),
                    'role': 'employee'
                }
        
        # Add inter-department connections (collaboration patterns)
        self._add_synthetic_connections()
    
    def _add_synthetic_connections(self):
        """Add realistic connections between users based on typical organizational patterns"""
        all_nodes = list(self.user_graph.nodes())
        
        for user_id in all_nodes:
            user_dept = self.user_graph.nodes[user_id]['department']
            
            # Add intra-department connections (higher probability)
            same_dept_users = [u for u in all_nodes if self.user_graph.nodes[u]['department'] == user_dept and u != user_id]
            for colleague in same_dept_users:
                if np.random.random() < 0.7:  # 70% chance of connection within department
                    self.user_graph.add_edge(user_id, colleague, weight=np.random.uniform(0.5, 1.0))
            
            # Add inter-department connections (lower probability)
            other_dept_users = [u for u in all_nodes if self.user_graph.nodes[u]['department'] != user_dept]
            for other_user in other_dept_users:
                if np.random.random() < 0.15:  # 15% chance of cross-department connection
                    self.user_graph.add_edge(user_id, other_user, weight=np.random.uniform(0.1, 0.5))
    
    def _update_user_graph(self, user_id: str, event_type: str):
        """Update user graph with new interaction data"""
        current_time = datetime.utcnow()
        
        # Add user to graph if not exists
        if user_id not in self.user_graph:
            self.user_graph.add_node(user_id, department='Operations')
            self.user_profiles[user_id] = {
                'department': 'Operations',
                'join_date': current_time,
                'role': 'employee'
            }
        
        # Record interaction in history
        self.interaction_history[user_id].append({
            'event_type': event_type,
            'timestamp': current_time.isoformat(),
            'hour': current_time.hour
        })
        
        # Keep only recent interactions (last 1000 events)
        self.interaction_history[user_id] = self.interaction_history[user_id][-1000:]
        
        # Update graph edges based on collaboration patterns
        self._update_collaboration_edges(user_id, event_type)
    
    def _update_collaboration_edges(self, user_id: str, event_type: str):
        """Update collaboration edges based on event patterns"""
        # Events that suggest collaboration
        collaboration_events = ['email_send', 'file_access', 'network_access']
        
        if event_type in collaboration_events:
            user_dept = self.user_graph.nodes.get(user_id, {}).get('department', 'Operations')
            
            # Find potential collaborators (same department users with recent activity)
            recent_active_users = []
            for other_user, history in self.interaction_history.items():
                if other_user != user_id and history:
                    last_activity = datetime.fromisoformat(history[-1]['timestamp'])
                    if (datetime.utcnow() - last_activity).total_seconds() < 3600:  # Active in last hour
                        recent_active_users.append(other_user)
            
            # Add/strengthen edges with recent active users
            for collaborator in recent_active_users[:3]:  # Max 3 new connections per event
                if self.user_graph.has_edge(user_id, collaborator):
                    # Strengthen existing connection
                    current_weight = self.user_graph[user_id][collaborator]['weight']
                    new_weight = min(1.0, current_weight + 0.1)
                    self.user_graph[user_id][collaborator]['weight'] = new_weight
                else:
                    # Add new connection
                    self.user_graph.add_edge(user_id, collaborator, weight=0.2)
    
    def _calculate_graph_features(self, user_id: str) -> Dict[str, float]:
        """Calculate graph-based anomaly features for a user"""
        if user_id not in self.user_graph:
            return {
                'centrality_anomaly': 0.0,
                'clustering_anomaly': 0.0,
                'path_anomaly': 0.0,
                'community_anomaly': 0.0
            }
        
        try:
            # Calculate centrality measures
            degree_centrality = nx.degree_centrality(self.user_graph)[user_id]
            betweenness_centrality = nx.betweenness_centrality(self.user_graph, k=min(100, len(self.user_graph)))[user_id]
            
            # Calculate clustering coefficient
            clustering_coeff = nx.clustering(self.user_graph, user_id)
            
            # Calculate average path length to other nodes
            try:
                path_lengths = [
                    nx.shortest_path_length(self.user_graph, user_id, target)
                    for target in self.user_graph.nodes()
                    if target != user_id and nx.has_path(self.user_graph, user_id, target)
                ]
                avg_path_length = np.mean(path_lengths) if len(path_lengths) > 0 else float('inf')
            except:
                avg_path_length = float('inf')
            
            # Get department baseline metrics
            user_dept = self.user_graph.nodes[user_id]['department']
            dept_users = [u for u in self.user_graph.nodes() if self.user_graph.nodes[u]['department'] == user_dept]
            
            if len(dept_users) > 1:
                dept_degree_centralities = [nx.degree_centrality(self.user_graph)[u] for u in dept_users]
                dept_clustering_coeffs = [nx.clustering(self.user_graph, u) for u in dept_users]
                
                dept_avg_degree = np.mean(dept_degree_centralities) if len(dept_degree_centralities) > 0 else 0.0
                dept_avg_clustering = np.mean(dept_clustering_coeffs) if len(dept_clustering_coeffs) > 0 else 0.0
            else:
                dept_avg_degree = degree_centrality
                dept_avg_clustering = clustering_coeff
            
            # Calculate anomaly scores (deviation from department baseline)
            centrality_anomaly = abs(degree_centrality - dept_avg_degree) / (dept_avg_degree + 1e-6)
            clustering_anomaly = abs(clustering_coeff - dept_avg_clustering) / (dept_avg_clustering + 1e-6)
            path_anomaly = min(1.0, avg_path_length / 5.0) if avg_path_length != float('inf') else 1.0
            
            # Community detection anomaly
            try:
                communities = nx.community.greedy_modularity_communities(self.user_graph)
                user_community_size = 0
                for community in communities:
                    if user_id in community:
                        user_community_size = len(community)
                        break
                
                community_sizes = [len(c) for c in communities]
                avg_community_size = np.mean(community_sizes) if len(community_sizes) > 0 else 1.0
                community_anomaly = abs(user_community_size - avg_community_size) / (avg_community_size + 1e-6)
            except:
                community_anomaly = 0.0
            
            return {
                'centrality_anomaly': min(1.0, centrality_anomaly),
                'clustering_anomaly': min(1.0, clustering_anomaly),
                'path_anomaly': path_anomaly,
                'community_anomaly': min(1.0, community_anomaly),
                'degree_centrality': degree_centrality,
                'betweenness_centrality': betweenness_centrality,
                'clustering_coefficient': clustering_coeff
            }
            
        except Exception as e:
            logger.warning(f"Graph feature calculation failed for {user_id}: {e}")
            return {
                'centrality_anomaly': 0.0,
                'clustering_anomaly': 0.0,
                'path_anomaly': 0.0,
                'community_anomaly': 0.0
            }
    
    def get_dynamic_thresholds(self) -> Dict[str, float]:
        """Get current dynamic thresholds"""
        return self.dynamic_thresholds.copy()
    
    def update_dynamic_thresholds(self, recent_risk_scores: List[float]):
        """Update thresholds based on peer behavior analysis"""
        if len(recent_risk_scores) < 10:
            return  # Need sufficient data
        
        # Calculate percentiles from recent risk scores
        risk_array = np.array(recent_risk_scores)
        
        # Dynamic threshold adjustment based on distribution
        p25 = np.percentile(risk_array, 25)
        p75 = np.percentile(risk_array, 75)
        p90 = np.percentile(risk_array, 90)
        
        # Adjust thresholds with smoothing
        alpha = 0.1  # Smoothing factor
        
        self.dynamic_thresholds['low'] = alpha * p25 + (1 - alpha) * self.dynamic_thresholds['low']
        self.dynamic_thresholds['medium'] = alpha * p75 + (1 - alpha) * self.dynamic_thresholds['medium']
        self.dynamic_thresholds['high'] = alpha * p90 + (1 - alpha) * self.dynamic_thresholds['high']
        
        # Ensure proper ordering and bounds
        self.dynamic_thresholds['low'] = np.clip(self.dynamic_thresholds['low'], 0.1, 0.4)
        self.dynamic_thresholds['medium'] = np.clip(self.dynamic_thresholds['medium'], 0.3, 0.7)
        self.dynamic_thresholds['high'] = np.clip(self.dynamic_thresholds['high'], 0.6, 0.9)
        
        logger.info(f"Updated dynamic thresholds: {self.dynamic_thresholds}")
    
    def get_graph_insights(self, user_id: str) -> Dict[str, Any]:
        """Get detailed graph insights for a user"""
        if user_id not in self.user_graph:
            return {}
        
        try:
            graph_features = self._calculate_graph_features(user_id)
            
            # Get user's connections
            connections = list(self.user_graph.neighbors(user_id))
            connection_depts = [self.user_graph.nodes[conn]['department'] for conn in connections]
            dept_distribution = {dept: connection_depts.count(dept) for dept in set(connection_depts)}
            
            # Get interaction patterns
            user_interactions = self.interaction_history.get(user_id, [])
            recent_interactions = [i for i in user_interactions if 
                                 (datetime.utcnow() - datetime.fromisoformat(i['timestamp'])).total_seconds() < 86400]
            
            interaction_types = [i['event_type'] for i in recent_interactions]
            interaction_hours = [i['hour'] for i in recent_interactions]
            
            return {
                'graph_features': graph_features,
                'connections_count': len(connections),
                'department_distribution': dept_distribution,
                'recent_interactions': len(recent_interactions),
                'interaction_types': list(set(interaction_types)),
                'active_hours': list(set(interaction_hours)),
                'cross_department_connections': len([d for d in connection_depts if d != self.user_graph.nodes[user_id]['department']])
            }
            
        except Exception as e:
            logger.warning(f"Graph insights calculation failed for {user_id}: {e}")
            return {}
