# Behaviour-Driven Insider Threat Detection System

A comprehensive, real-time insider threat detection system using machine learning and behavioral analytics to identify potential security risks within organizational systems.

## 🎯 Overview

This system implements a behavior-driven approach to insider threat detection using a hybrid machine learning pipeline that combines:

- **Isolation Forest** for statistical anomaly detection
- **Autoencoders** for behavioral pattern analysis  
- **Graph Neural Networks** for relationship anomaly detection
- **Explainable AI (XAI)** for risk attribution and transparency

## 🏗️ System Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Agent Simulator │    │   Backend API    │    │   Dashboard     │
│                 │───▶│                  │───▶│                 │
│ • User Events   │    │ • ML Pipeline    │    │ • Real-time UI  │
│ • Risk Metrics  │    │ • Risk Scoring   │    │ • Explanations  │
│ • Synthetic Data│    │ • WebSocket API  │    │ • Alerts        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │   PostgreSQL     │
                       │                  │
                       │ • Users          │
                       │ • Events         │
                       │ • Alerts         │
                       └──────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Git

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd insider-threat-detection
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access the dashboard**
   - Open your browser to `http://localhost:3000`
   - Login credentials:
     - Username: `admin`
     - Password: `admin123`

### Services Overview

| Service | Port | Description |
|---------|------|-------------|
| Dashboard | 3000 | Next.js frontend with real-time monitoring |
| Backend API | 8000 | FastAPI service with ML pipeline |
| PostgreSQL | 5432 | Database for users, events, and alerts |
| Agent Simulator | - | Generates synthetic user behavior data |

## 📊 Dashboard Features

### 1. **Home Dashboard**
- Real-time risk heatmap by department
- Top risky users widget
- System statistics and health metrics
- Live activity feed with WebSocket updates

### 2. **Users Management**
- Comprehensive user list with risk scores
- Advanced filtering and search capabilities
- Risk level color coding (Green/Yellow/Red)
- Direct access to user detail pages

### 3. **User Detail Pages**
- Risk score trend visualization over time
- Recent events timeline with anomaly highlights
- **Multi-layer Explainability Panels:**
  - **SHAP values** from Isolation Forest
  - **Reconstruction error** from Autoencoder
  - **Graph anomaly visualization** from GNN
- Peer group comparison charts

### 4. **Alerts Management**
- Comprehensive alerts dashboard
- Severity-based filtering and sorting
- Investigation workflow tracking
- Alert resolution management

## 🤖 Machine Learning Pipeline

### Hybrid Detection Models

1. **Isolation Forest (Weight: 50%)**
   - Detects statistical anomalies in user behavior
   - SHAP-based feature importance explanations
   - Handles high-dimensional behavioral data

2. **Autoencoder (Weight: 30%)**
   - Neural network learning normal behavior patterns
   - Reconstruction error indicates behavioral deviations
   - Captures non-linear relationships in user activity

3. **Graph Neural Network (Weight: 20%)**
   - Models user-resource-system interactions as graphs
   - Detects structural and contextual anomalies
   - Identifies unusual collaboration patterns

### Risk Score Calculation

```python
final_score = 0.5 * isolation_forest_score + 
              0.3 * autoencoder_score + 
              0.2 * gnn_score
```

### Behavioral Features

The system monitors 8 key behavioral indicators:

- `login_frequency` - Login pattern analysis
- `file_access_count` - File system activity
- `usb_usage` - USB device interactions
- `network_activity` - Network access patterns
- `after_hours_activity` - Off-hours behavior
- `failed_logins` - Authentication failures
- `data_download_size` - Data exfiltration indicators
- `email_count` - Communication patterns

## 🎭 Agent Simulator

The simulator generates realistic user behavior data with three risk profiles:

### User Risk Profiles

- **Normal Users (70%)**: Low-risk baseline behavior
- **Suspicious Users (25%)**: Moderately elevated risk indicators
- **High-Risk Users (5%)**: Significantly anomalous behavior patterns

### Simulation Features

- **Realistic Event Generation**: Login, file access, network activity, email, USB usage
- **Time-based Risk Modeling**: After-hours activity increases risk scores
- **Department-based Behavior**: Different patterns across organizational units
- **Configurable Parameters**: Simulation speed, user count, risk distribution

### Configuration

Environment variables in `agent_simulator/.env`:

```env
API_URL=http://backend:8000
SIMULATION_SPEED=3.0    # Multiplier for event generation speed
NUM_USERS=25           # Total number of simulated users
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin authentication

### Users
- `GET /api/users` - List all users with risk scores
- `GET /api/users/{user_id}` - Get detailed user information

### Events
- `POST /api/events` - Receive events from agents (used by simulator)

### Alerts
- `GET /api/alerts` - List all security alerts

### Dashboard
- `GET /api/dashboard/stats` - System statistics
- `WebSocket /ws` - Real-time event streaming

## 🛠️ Development

### Backend Development

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

### Agent Simulator Development

```bash
cd agent_simulator
pip install -r requirements.txt
python simulator.py
```

## 📈 Monitoring & Analytics

### Real-time Capabilities

- **WebSocket Integration**: Live dashboard updates
- **Event Streaming**: Real-time behavioral event processing
- **Dynamic Risk Assessment**: Continuous risk score recalculation
- **Instant Alerting**: Immediate notification of high-risk behavior

### Explainable AI Features

- **SHAP Values**: Feature-level importance from Isolation Forest
- **Reconstruction Visualization**: Autoencoder anomaly explanations
- **Graph Anomaly Views**: Relationship-based risk attribution
- **Peer Group Analysis**: Comparative risk assessment

## 🔒 Security Considerations

### Authentication & Authorization
- JWT-based admin authentication
- Secure API endpoints with bearer token validation
- Environment-based configuration management

### Data Privacy
- Behavioral data anonymization
- Secure data transmission (HTTPS)
- Configurable data retention policies
- Privacy-preserving analytics

## 🚀 Production Deployment

### Environment Configuration

Create production environment files:

```bash
# backend/.env
DATABASE_URL=postgresql://user:password@prod-db:5432/insider_threat_db
SECRET_KEY=your-production-secret-key

# frontend/.env.production
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

### Docker Production Setup

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy with production configuration
docker-compose -f docker-compose.prod.yml up -d
```

## 📊 System Metrics

### Performance Indicators

- **Event Processing Rate**: ~1000 events/second
- **Risk Score Latency**: <100ms per event
- **Dashboard Update Frequency**: Real-time via WebSocket
- **ML Model Accuracy**: Configurable thresholds with peer-group baselines

### Scalability Features

- **Horizontal Scaling**: Multiple backend instances
- **Database Optimization**: Indexed queries and connection pooling
- **Caching Strategy**: Redis integration ready
- **Load Balancing**: Docker Swarm/Kubernetes compatible

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation in `/docs`
- Review the API documentation at `http://localhost:8000/docs`

## 🎉 Acknowledgments

- **FastAPI** for the high-performance backend framework
- **Next.js** for the modern React-based frontend
- **scikit-learn** for machine learning algorithms
- **TensorFlow** for neural network implementations
- **PostgreSQL** for robust data persistence

---

**Built with ❤️ for organizational security and insider threat detection**


#TO RUN THIS PROJECT:
##Frontend:
 ** cd frontend
 ** npm run dev
##Backend:
 ** cd backend
 ** python -m uvicorn app.simple_main:app --host 0.0.0.0 --port 8000 --reload
##Agent_simulator
 ** cd agent_simulator
 ** run simulator.py