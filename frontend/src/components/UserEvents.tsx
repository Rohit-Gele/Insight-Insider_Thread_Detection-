'use client';

import { Clock, FileText, Wifi, Usb, Mail, LogIn } from 'lucide-react';

interface Event {
  id: number;
  event_type: string;
  timestamp: string;
  details: any;
  risk_indicators: any;
}

interface UserEventsProps {
  events: Event[];
}

export default function UserEvents({ events }: UserEventsProps) {
  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'login':
        return LogIn;
      case 'file_access':
        return FileText;
      case 'network_access':
        return Wifi;
      case 'usb_insert':
        return Usb;
      case 'email_send':
        return Mail;
      default:
        return Clock;
    }
  };

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'login':
        return 'bg-blue-100 text-blue-600';
      case 'file_access':
        return 'bg-green-100 text-green-600';
      case 'network_access':
        return 'bg-purple-100 text-purple-600';
      case 'usb_insert':
        return 'bg-red-100 text-red-600';
      case 'email_send':
        return 'bg-yellow-100 text-yellow-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
    };
  };

  const formatEventType = (eventType: string) => {
    return eventType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Events</h3>
      
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {events.map((event) => {
          const Icon = getEventIcon(event.event_type);
          const { date, time } = formatTimestamp(event.timestamp);
          
          return (
            <div key={event.id} className="flex items-start space-x-4 p-4 rounded-lg bg-gray-50">
              <div className={`p-2 rounded-lg ${getEventColor(event.event_type)}`}>
                <Icon className="h-4 w-4" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-900">
                    {formatEventType(event.event_type)}
                  </h4>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">{date}</p>
                    <p className="text-xs text-gray-500">{time}</p>
                  </div>
                </div>
                
                {event.details && Object.keys(event.details).length > 0 && (
                  <div className="mt-2">
                    <div className="text-xs text-gray-600">
                      {Object.entries(event.details).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="font-medium">{key}:</span>
                          <span>{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {event.risk_indicators && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {Object.entries(event.risk_indicators).map(([key, value]) => (
                      <span
                        key={key}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                      >
                        {key}: {typeof value === 'number' ? value.toFixed(2) : String(value)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {events.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Clock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p>No recent events found</p>
        </div>
      )}
    </div>
  );
}
