export const attendanceTrend = [
  { day: 'Mon', attendance: 58, confidence: 91 },
  { day: 'Tue', attendance: 64, confidence: 92 },
  { day: 'Wed', attendance: 79, confidence: 95 },
  { day: 'Thu', attendance: 82, confidence: 96 },
  { day: 'Fri', attendance: 84, confidence: 98 },
  { day: 'Sat', attendance: 60, confidence: 89 },
  { day: 'Sun', attendance: 41, confidence: 87 }
];

export const recognitionLogs = [
  { name: 'Rahul Kumar', id: 'STU2025001', time: '10:30:41 AM', result: 'Recognized', tone: 'emerald' },
  { name: 'Anjali Sharma', id: 'STU2025023', time: '10:30:39 AM', result: 'Recognized', tone: 'emerald' },
  { name: 'Vikram Singh', id: 'STU2025045', time: '10:30:37 AM', result: 'Recognized', tone: 'emerald' },
  { name: 'Unknown Face', id: 'UNK-103', time: '10:30:33 AM', result: 'Flagged', tone: 'rose' }
];

export const cameraRows = [
  { name: 'Camera 01 - Main Gate', stream: 'http://192.168.1.5:81/stream', location: 'Main Entrance', state: 'Online', ai: true },
  { name: 'Camera 02 - Classroom A', stream: 'http://192.168.1.6:81/stream', location: 'Block A', state: 'Online', ai: true },
  { name: 'Camera 03 - Lab', stream: 'http://192.168.1.7:81/stream', location: 'Lab Wing', state: 'Offline', ai: false },
  { name: 'Camera 04 - Library', stream: 'http://192.168.1.8:81/stream', location: 'Library', state: 'Online', ai: true }
];

export const aiSteps = [
  { title: 'Face Detection', status: 'Completed', detail: 'Detecting face in live frame', tone: 'emerald' },
  { title: 'Face Alignment', status: 'Completed', detail: 'Aligning facial landmarks', tone: 'emerald' },
  { title: 'Feature Extraction', status: 'Running', detail: 'Generating embeddings now', tone: 'cyan' },
  { title: 'Quality Assessment', status: 'Queued', detail: 'Checking blur and lighting', tone: 'slate' },
  { title: 'Data Storage', status: 'Queued', detail: 'Saving identity vector securely', tone: 'slate' }
];

export const faceSamples = ['Front', 'Left', 'Right', 'Smile', 'Neutral'];

export const healthChecks = [
  { name: 'CPU load', value: '24%', width: 24, tone: 'emerald' },
  { name: 'GPU inference', value: '86%', width: 86, tone: 'cyan' },
  { name: 'Camera latency', value: '18 ms', width: 32, tone: 'emerald' },
  { name: 'Dataset storage', value: '86 GB', width: 72, tone: 'violet' }
];
