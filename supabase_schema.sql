-- Database Schema for GCET Hostel Management System

-- 1. Profiles Table (Users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    name TEXT NOT NULL,
    register_number TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('admin', 'student')) NOT NULL,
    hostel_name TEXT CHECK (hostel_name IN ('Lhozha Boys Hostel', 'Ponni Girls Hostel')),
    department TEXT,
    year TEXT,
    room_number TEXT,
    floor TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Complaints Table
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id),
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'in-progress', 'resolved')) DEFAULT 'pending',
    assigned_to TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Mess Menu Table
CREATE TABLE mess_menu (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hostel_name TEXT NOT NULL,
    day TEXT NOT NULL,
    breakfast TEXT,
    lunch TEXT,
    dinner TEXT,
    UNIQUE(hostel_name, day)
);

-- 4. Mess Payments Table
CREATE TABLE mess_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id),
    month TEXT NOT NULL,
    year INTEGER NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status TEXT CHECK (status IN ('paid', 'unpaid')) DEFAULT 'unpaid',
    payment_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Outing Requests Table
CREATE TABLE outing_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id),
    type TEXT CHECK (type IN ('outing', 'home-pass')),
    destination TEXT NOT NULL,
    from_date TIMESTAMP WITH TIME ZONE NOT NULL,
    to_date TIMESTAMP WITH TIME ZONE NOT NULL,
    reason TEXT,
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Mess Reduction Table
CREATE TABLE mess_reduction (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id),
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    reason TEXT,
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    refund_amount NUMERIC(10, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Announcements Table
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    hostel_name TEXT DEFAULT 'all', -- 'all', 'Lhozha', 'Ponni'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE mess_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE outing_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mess_reduction ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Basic RLS Policies (Example)
-- Profiles: Users can read their own profile, admins can read all
CREATE POLICY "Profiles are viewable by owner and admin" ON profiles
    FOR SELECT USING (auth.uid() = id OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Complaints: Students can create and read their own, admins can read all
CREATE POLICY "Students can view their own complaints" ON complaints
    FOR SELECT USING (auth.uid() = student_id OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "Students can create complaints" ON complaints
    FOR INSERT WITH CHECK (auth.uid() = student_id);
