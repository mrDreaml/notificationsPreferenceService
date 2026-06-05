// should be the same as in the database: init.sql

export type NotificationType = 'transactional_email' | 'marketing_email' | 'transactions' | 'telegram';
export type ChannelType = 'email' | 'sms' | 'push' | 'telegram';
export type RegionType = 'EU' | 'US' | 'UK' | 'CA';
