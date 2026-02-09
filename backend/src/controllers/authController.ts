import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { getSupabase, getAdminSupabase } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import config from '../config';
import logger from '../utils/logger';

const generateTokens = (userId: string): { accessToken: string; refreshToken: string } => {
  const accessToken = jwt.sign(
    { userId },
    config.jwt.secret,
    { expiresIn: '7d' as any }
  );

  const refreshToken = jwt.sign(
    { userId, type: 'refresh' },
    config.jwt.refreshSecret,
    { expiresIn: '30d' as any }
  );

  return { accessToken, refreshToken };
};

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password, name } = req.body;

  const supabase = getSupabase();
  const adminSupabase = getAdminSupabase();

  // Check if user exists
  const { data: existingUsers } = await supabase
    .from('profiles')
    .select('email')
    .eq('email', email.toLowerCase())
    .limit(1);

  if (existingUsers && existingUsers.length > 0) {
    throw new ApiError('Email already registered', 400);
  }

  // Create user in Supabase Auth
  const { data: authUser, error: authError } = await adminSupabase.auth.admin.createUser({
    email: email.toLowerCase(),
    password,
    email_confirm: true,
    user_metadata: { name },
  });

  if (authError) {
    logger.error('Failed to create auth user:', authError);
    throw new ApiError('Registration failed', 500);
  }

  const userId = authUser.user?.id;
  if (!userId) {
    throw new ApiError('Failed to get user ID', 500);
  }

  // Create profile
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      email: email.toLowerCase(),
      name,
      refresh_tokens: [],
    });

  if (profileError) {
    logger.error('Failed to create profile:', profileError);
  }

  const { accessToken, refreshToken } = generateTokens(userId);

  // Save refresh token
  await supabase
    .from('profiles')
    .update({ 
      refresh_tokens: [refreshToken],
      usage: {
        documentsCreated: 1,
        wordsProcessed: 0,
        aiSuggestionsUsed: 0,
        lastActive: new Date().toISOString(),
      },
    })
    .eq('id', userId);

  logger.info(`New user registered: ${email}`);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: {
        id: userId,
        email: email.toLowerCase(),
        name,
        subscription: 'free',
      },
      accessToken,
      refreshToken,
    },
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;

  const supabase = getSupabase();

  // Sign in with Supabase
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: email.toLowerCase(),
    password,
  });

  if (authError) {
    throw new ApiError('Invalid email or password', 401);
  }

  const user = authData.user;
  if (!user) {
    throw new ApiError('User not found', 404);
  }

  // Get user profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    throw new ApiError('User profile not found', 404);
  }

  const { accessToken, refreshToken } = generateTokens(user.id);

  // Add refresh token to user's token list
  const refreshTokens = [...(profile.refresh_tokens || []), refreshToken].slice(-5);
  
  await supabase
    .from('profiles')
    .update({
      refresh_tokens: refreshTokens,
      usage: {
        ...profile.usage,
        lastActive: new Date().toISOString(),
      },
    })
    .eq('id', user.id);

  logger.info(`User logged in: ${email}`);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        email: profile.email,
        name: profile.name,
        subscription: profile.subscription,
        preferences: profile.preferences,
      },
      accessToken,
      refreshToken,
    },
  });
});

export const refreshTokenHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new ApiError('Refresh token required', 400);
  }

  try {
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as {
      userId: string;
      type: string;
    };

    if (decoded.type !== 'refresh') {
      throw new ApiError('Invalid token type', 401);
    }

    const supabase = getSupabase();

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', decoded.userId)
      .single();

    if (error || !profile || !profile.refresh_tokens?.includes(refreshToken)) {
      throw new ApiError('Invalid refresh token', 401);
    }

    // Remove old refresh token
    const refreshTokens = profile.refresh_tokens.filter(
      (token: string) => token !== refreshToken
    );

    const tokens = generateTokens(decoded.userId);
    refreshTokens.push(tokens.refreshToken);

    await supabase
      .from('profiles')
      .update({ refresh_tokens: refreshTokens.slice(-5) })
      .eq('id', decoded.userId);

    res.json({
      success: true,
      data: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    });
    
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError('Refresh token expired', 401);
    }
    throw new ApiError('Invalid refresh token', 401);
  }
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { refreshToken } = req.body;
  const userId = req.userId;

  if (userId && refreshToken) {
    const supabase = getSupabase();

    const { data: profile } = await supabase
      .from('profiles')
      .select('refresh_tokens')
      .eq('id', userId)
      .single();

    if (profile?.refresh_tokens) {
      const refreshTokens = profile.refresh_tokens.filter(
        (token: string) => token !== refreshToken
      );
      
      await supabase
        .from('profiles')
        .update({ refresh_tokens: refreshTokens })
        .eq('id', userId);
    }
  }

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  
  if (!userId) {
    throw new ApiError('User not found', 404);
  }

  const supabase = getSupabase();

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !profile) {
    throw new ApiError('User not found', 404);
  }

  res.json({
    success: true,
    data: {
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        subscription: profile.subscription,
        preferences: profile.preferences,
        usage: profile.usage,
        createdAt: profile.created_at,
      },
    },
  });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { name, preferences } = req.body;

  if (!userId) {
    throw new ApiError('User not found', 404);
  }

  const supabase = getSupabase();

  const updates: any = { updated_at: new Date().toISOString() };
  if (name) updates.name = name;
  if (preferences) updates.preferences = preferences;

  const { data: profile, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw new ApiError('Failed to update profile', 500);
  }

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        subscription: profile.subscription,
        preferences: profile.preferences,
      },
    },
  });
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.userId;

  if (!userId) {
    throw new ApiError('User not found', 404);
  }

  const supabase = getSupabase();

  // Verify current password
  const { data: user } = await supabase.auth.getUser(userId);
  
  if (!user.user) {
    throw new ApiError('User not found', 404);
  }

  // Sign in with current password to verify
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.user.email!,
    password: currentPassword,
  });

  if (verifyError) {
    throw new ApiError('Current password is incorrect', 400);
  }

  // Update password using admin API
  const adminSupabase = getAdminSupabase();
  const { error: updateError } = await (adminSupabase.auth.admin as any).updateUser(
    userId,
    { password: newPassword }
  );

  if (updateError) {
    throw new ApiError('Failed to change password', 500);
  }

  logger.info(`Password changed for user: ${userId}`);

  res.json({
    success: true,
    message: 'Password changed successfully',
  });
});
