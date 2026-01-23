// Types principaux pour TaskReward

export interface User {
  id: string;
  email: string;
  name: string;
  department: Department;
  role: UserRole;
  createdAt: Date;
  updatedAt?: Date;
  pointsUsed?: number;
}

export const Department = {
  IT: 'IT' as const,
  HR: 'HR' as const,
  Sales: 'Sales' as const,
  Ops: 'Ops' as const,
} as const;

export type Department = typeof Department[keyof typeof Department];

export const UserRole = {
  ADMIN: 'admin' as const,
  EMPLOYEE: 'employee' as const,
  GUEST: 'guest' as const,
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface Task {
  id: string;
  title: string;
  description: string;
  department: Department;
  points: number;
  status: TaskStatus;
  createdAt: Date;
  updatedAt?: Date;
  assignedTo?: string;
  completedBy?: string;
  files?: TaskFile[];
}

export const TaskStatus = {
  OPEN: 'open' as const,
  IN_PROGRESS: 'in_progress' as const,
  DONE: 'done' as const,
} as const;

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

export interface TaskFile {
  id: string;
  name: string;
  type: FileType;
  url: string;
  size: number;
}

export const FileType = {
  WORD: 'Word' as const,
  POWERPOINT: 'PowerPoint' as const,
  EXCEL: 'Excel' as const,
  PDF: 'PDF' as const,
  IMAGE: 'Image' as const,
} as const;

export type FileType = typeof FileType[keyof typeof FileType];

export interface Reward {
  id: string;
  title: string;
  description: string;
  department: Department;
  points: number;
  category: RewardCategory;
  available: boolean;
  createdAt: Date;
  imageUrl?: string;
}

export const RewardCategory = {
  ELECTRONICS: 'electronics' as const,
  VOUCHERS: 'vouchers' as const,
  EXPERIENCES: 'experiences' as const,
  MERCHANDISE: 'merchandise' as const,
} as const;

export type RewardCategory = typeof RewardCategory[keyof typeof RewardCategory];

export interface Exchange {
  id: string;
  userId: string;
  rewardId: string;
  exchangedAt: Date;
  status: ExchangeStatus;
  pointsUsed: number;
}

export const ExchangeStatus = {
  PENDING: 'pending' as const,
  COMPLETED: 'completed' as const,
  CANCELLED: 'cancelled' as const,
} as const;

export type ExchangeStatus = typeof ExchangeStatus[keyof typeof ExchangeStatus];

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export interface ServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends Omit<User, 'id' | 'createdAt'> {
  password: string;
  confirmPassword: string;
}

// Types pour la navigation
export type RootStackParamList = {
  Home: undefined;
  Tasks: undefined;
  Rewards: undefined;
  Admin: undefined;
  SignIn: undefined;
  Login: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  SignIn: undefined;
  Login: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Rewards: undefined;
  Admin: undefined;
};

// Types pour les contextes
export interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  department: Department | null;
  setDepartment: (dept: Department | null) => void;
}

export interface DataContextType {
  tasks: Task[];
  rewards: Reward[];
  users: User[];
  loading: boolean;
  error: string | null;
  refreshTasks: () => Promise<void>;
  refreshRewards: () => Promise<void>;
  refreshUsers: () => Promise<void>;
}

// Types pour les composants (interfaces seulement)
export interface TaskCardProps {
  task: Task;
  onPress: (taskId: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  showStatus?: boolean;
}

export interface RewardCardProps {
  reward: Reward;
  onPress: (rewardId: string) => void;
  userPoints?: number;
  canAfford?: boolean;
}

export interface StatCardProps {
  label: string;
  value: string;
  icon: string; // Changé depuis keyof typeof Ionicons.glyphMap
  color: string;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'stable';
  };
}

// Types pour le thème
export interface Theme {
  colors: {
    primary: string;
    primaryLight: string;
    primaryDark: string;
    secondary: string;
    secondaryLight: string;
    secondaryDark: string;
    accent: string;
    success: string;
    warning: string;
    danger: string;
    background: string;
    surface: string;
    surfaceLight: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    border: string;
    divider: string;
    overlay: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
  };
  typography: {
    h1: React.CSSProperties;
    h2: React.CSSProperties;
    h3: React.CSSProperties;
    h4: React.CSSProperties;
    h5: React.CSSProperties;
    body: React.CSSProperties;
    bodySmall: React.CSSProperties;
    caption: React.CSSProperties;
    button: React.CSSProperties;
  };
  shadows: {
    low: React.CSSProperties;
    medium: React.CSSProperties;
    high: React.CSSProperties;
    glow: React.CSSProperties;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  gradients: {
    primary: [string, string];
    secondary: [string, string];
    accent: [string, string];
    success: [string, string];
    premium: [string, string];
    dark: [string, string];
  };
}
