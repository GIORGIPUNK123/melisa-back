import * as yup from 'yup';

export const emailOtpSchema = yup.object().shape({
  email: yup
    .string()
    .email('Please write correct email')
    .required('Email is required'),
});
export const loginSchema = yup.object().shape({
  email: yup.string().email().required(),
  password: yup.string().required(),
});
export const registerSchema = yup.object().shape({
  email: yup
    .string()
    .email('Please write correct email')
    .required('Email is required'),
  password: yup
    .string()
    .required('Password is required')
    .trim()
    .min(6)
    .matches(/\d/, 'Must include at least one number'),
  username: yup
    .string()
    .min(3)
    .max(50)
    .required('Username is required')
    .matches(/^\S*$/, 'Spaces are not allowed'),
  nickname: yup.string().min(3).required('Nickname is required'),
});
