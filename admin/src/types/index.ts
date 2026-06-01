// 用户相关类型
export interface User {
  id: number;
  username?: string;
  password?: string;
  phone?: string;
  openid?: string;
  unionid?: string;
  nickname?: string;
  avatar?: string;
  role: 'admin' | 'receptionist' | 'user' | 'doctor';
  store_id?: number;
  store?: Store;
  customer_profile?: CustomerProfile;
  created_at?: string;
  updated_at?: string;
}

// 客户档案相关类型
export interface CustomerProfile {
  id: number;
  user_id: number;
  profile_number: string;
  customer_avatar?: string;
  customer_phone: string;
  customer_name: string;
  medical_history?: string;
  registration_date: string;
  birth_date: string;
  age?: number;
  gender: '男' | '女' | '其他';
  email?: string;
  home_address?: string;
  source_channel: '会员推荐' | '直接到店' | '商家推荐' | '朋友介绍' | '直系亲属' | '优抚人员';
  created_at?: string;
  updated_at?: string;
}

export interface CustomerProfileFormData {
  user_id: number;
  customer_avatar?: string;
  customer_phone: string;
  customer_name: string;
  medical_history?: string;
  birth_date: string;
  gender: '男' | '女' | '其他';
  email?: string;
  home_address?: string;
  source_channel: '会员推荐' | '直接到店' | '商家推荐' | '朋友介绍' | '直系亲属' | '优抚人员';
}

// 跟进记录相关类型
export interface FollowUpRecord {
  id: number;
  customer_profile_id: number;
  follow_up_date: string;
  follower_name: string;
  follower_id?: number;
  content: string;
  is_initial: boolean;
  created_at?: string;
  updated_at?: string;
  customer_profile?: CustomerProfile;
}

export interface FollowUpRecordFormData {
  customer_profile_id: number;
  follow_up_date: string;
  follower_name: string;
  follower_id?: number;
  content: string;
  is_initial?: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// 轮播图相关类型
export interface Banner {
  id: number;
  title: string;
  image_url: string;
  detail_content?: string;
  sort_order: number;
  status: 'active' | 'inactive';
  services?: Service[];
  created_at?: string;
  updated_at?: string;
}

export interface BannerFormData {
  title: string;
  image_url: string;
  detail_content?: string;
  sort_order?: number;
  status?: 'active' | 'inactive';
  service_ids?: number[];
}

// 活动相关类型
export interface Activity {
  id: number;
  title: string;
  description?: string;
  image_url: string;
  detail_content?: string;
  sort_order: number;
  status: 'active' | 'inactive';
  services?: Service[];
  created_at?: string;
  updated_at?: string;
}

export interface ActivityFormData {
  title: string;
  description?: string;
  image_url: string;
  detail_content?: string;
  sort_order?: number;
  status?: 'active' | 'inactive';
  service_ids?: number[];
}

// 门店相关类型
export interface Store {
  id: number;
  name: string;
  image_url?: string;
  contact_phone: string;
  address: string;
  sales_count: number;
  rating: number;
  latitude?: number;
  longitude?: number;
  created_at?: string;
  updated_at?: string;
}

export interface StoreFormData {
  name: string;
  image_url?: string;
  contact_phone: string;
  address: string;
  sales_count?: number;
  rating?: number;
}

// 医师相关类型
export interface Doctor {
  id: number;
  store_id: number;
  name: string;
  introduction?: string;
  image_url?: string;
  service_start_time: string;
  service_end_time: string;
  user_id?: number;
  store?: Store;
  user?: User;
  services?: Service[];
  created_at?: string;
  updated_at?: string;
}

export interface DoctorFormData {
  store_id: number;
  name: string;
  introduction?: string;
  image_url?: string;
  service_start_time: string;
  service_end_time: string;
}

// 医师账号相关类型
export interface DoctorAccountFormData {
  username: string;
  password: string;
  confirmPassword?: string;
}

export interface DoctorAccountUpdatePasswordData {
  password: string;
  newPassword: string;
  confirmNewPassword?: string;
}

export interface DoctorServiceUpdateData {
  service_ids: number[];
}

// 服务项目相关类型
export type ProjectType = 'advanced' | 'basic';

export interface Service {
  id: number;
  name: string;
  introduction?: string;
  image_url?: string;
  service_start_time: string;
  service_end_time: string;
  slot_duration: number;
  price?: number;
  project_type: ProjectType;
  created_at?: string;
  updated_at?: string;
}

export interface ServiceFormData {
  name: string;
  introduction?: string;
  image_url?: string;
  service_start_time: string;
  service_end_time: string;
  slot_duration?: number;
  price?: number;
  project_type: ProjectType;
}

export interface AvailableSlots {
  date: string;
  service_id: number;
  service_name: string;
  all_slots: string[];
  booked_slots: string[];
  available_slots: string[];
}

// 预约相关类型
export interface Appointment {
  id: number;
  service_id: number;
  doctor_id?: number;
  store_id: number;
  appointment_date: string;
  appointment_time: string;
  customer_name: string;
  customer_phone: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  remark?: string;
  service?: Service;
  doctor?: Doctor;
  store?: Store;
  created_at?: string;
  updated_at?: string;
}

export interface AppointmentFormData {
  service_id: number;
  doctor_id?: number;
  store_id: number;
  appointment_date: string;
  appointment_time: string;
  customer_name: string;
  customer_phone: string;
  remark?: string;
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  pageSize?: number; // make optional if sometimes missing
}

// 上传相关类型
export interface UploadResponse {
  url: string;
  filename: string;
  size: number;
  mimetype: string;
}

// 牙齿异常原因相关类型
export interface TeethAbnormalReason {
  id: number;
  name: string;
  sort_order: number;
  is_enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TeethAbnormalReasonFormData {
  name?: string;
  sort_order?: number;
  is_enabled?: boolean;
}
