-- Script para crear perfiles para usuarios existentes que no tienen perfil
-- Ejecuta esto en el SQL Editor de Supabase si tienes usuarios sin perfil

-- Crear perfiles para todos los usuarios de auth.users que no tienen perfil en profiles
INSERT INTO public.profiles (id, email, full_name)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'full_name', 'Usuario') as full_name
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Verificar cuántos perfiles se crearon
SELECT COUNT(*) as perfiles_creados
FROM public.profiles;

-- Ver todos los perfiles
SELECT id, email, full_name, created_at
FROM public.profiles
ORDER BY created_at DESC;

