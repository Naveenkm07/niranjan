'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Car,
  Bike,
  Zap,
  Truck,
  CreditCard,
  Smartphone,
  Wallet,
  Calendar,
  Shield,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import {
  cn,
  formatCurrency,
  formatDateTime,
  parseLocalDate,
  parseLocalTime,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { ParkingSpace, VehicleType, Booking, PaymentMethod } from '@/types';
import { useAppStore } from '@/lib/store';

const vehicleIcons: Record<VehicleType, React.ReactNode> = {
  car: <Car className="w-5 h-5" />,
  bike: <Bike className="w-5 h-5" />,
  ev: <Zap className="w-5 h-5" />,
  truck: <Truck className="w-5 h-5" />,
};

const vehicleLabels: Record<VehicleType, string> = {
  car: 'Car',
  bike: 'Bike',
  ev: 'EV',
  truck: 'Truck',
};

const paymentMethods: {
  value: PaymentMethod;
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    value: 'upi',
    label: 'UPI',
    icon: <Smartphone className="w-5 h-5" />,
    description: 'Pay via UPI apps (GPay, PhonePe, Paytm)',
  },
  {
    value: 'card',
    label: 'Credit/Debit Card',
    icon: <CreditCard className="w-5 h-5" />,
    description: 'Visa, Mastercard, RuPay',
  },
  {
    value: 'wallet',
    label: 'Wallet Balance',
    icon: <Wallet className="w-5 h-5" />,
    description: 'Pay instantly from your Parking Finder wallet',
  },
];

const STEPS = [
  { id: 1, title: 'Select Time', icon: <Calendar className="w-5 h-5" /> },
  { id: 2, title: 'Vehicle Details', icon: <Car className="w-5 h-5" /> },
  { id: 3, title: 'Payment', icon: <CreditCard className="w-5 h-5" /> },
  { id: 4, title: 'Confirm', icon: <Shield className="w-5 h-5" /> },
];

interface BookingModalProps {
  space: ParkingSpace;
  isOpen: boolean;
  onClose: () => void;
  initialDurationHours?: number;
  onBookingComplete: (
    booking: Omit<Booking, 'id' | 'qrCode' | 'createdAt' | 'status'>
  ) => Promise<void> | void;
}

function getNowMs(): number {
  return Date.now();
}

function getDefaultWindow(durationHours = 2): {
  startDateStr: string;
  startTimeStr: string;
  endDateStr: string;
  endTimeStr: string;
} {
  const start = new Date();
  start.setMinutes(start.getMinutes() + 15, 0, 0);
  const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);
  return {
    startDateStr: toLocalDateInputValue(start),
    startTimeStr: toLocalTimeInputValue(start),
    endDateStr: toLocalDateInputValue(end),
    endTimeStr: toLocalTimeInputValue(end),
  };
}

export function BookingModal(props: BookingModalProps) {
  if (!props.isOpen) return null;
  return <BookingModalContent key={`${props.space.id}-${props.initialDurationHours ?? 2}`} {...props} />;
}

function BookingModalContent({
  space,
  isOpen,
  onClose,
  initialDurationHours = 2,
  onBookingComplete,
}: BookingModalProps) {
  const { savedVehicles, user, walletBalance } = useAppStore();
  const [currentStep, setCurrentStep] = useState(1);

  const [startDateStr, setStartDateStr] = useState(() => getDefaultWindow(initialDurationHours).startDateStr);
  const [startTimeStr, setStartTimeStr] = useState(() => getDefaultWindow(initialDurationHours).startTimeStr);
  const [endDateStr, setEndDateStr] = useState(() => getDefaultWindow(initialDurationHours).endDateStr);
  const [endTimeStr, setEndTimeStr] = useState(() => getDefaultWindow(initialDurationHours).endTimeStr);

  const matchingVehicle = savedVehicles.find((v) => space.vehicleTypes.includes(v.type));
  const [vehicleNumber, setVehicleNumber] = useState(() => matchingVehicle?.number || '');
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType>(
    () => matchingVehicle?.type || space.vehicleTypes[0] || 'car'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startDatetime = useMemo(
    () => parseLocalTime(startTimeStr, parseLocalDate(startDateStr)),
    [startDateStr, startTimeStr]
  );
  const endDatetime = useMemo(
    () => parseLocalTime(endTimeStr, parseLocalDate(endDateStr)),
    [endDateStr, endTimeStr]
  );

  const durationHours = useMemo(() => {
    const diffMs = endDatetime.getTime() - startDatetime.getTime();
    return Math.max(0, diffMs / (1000 * 60 * 60));
  }, [startDatetime, endDatetime]);

  const rawHourlyTotal = Math.round(durationHours * space.hourlyRate);
  const cappedTotal =
    durationHours >= 8
      ? Math.min(rawHourlyTotal, space.dailyRate * Math.ceil(durationHours / 24))
      : rawHourlyTotal;
  const dailyCapApplied = durationHours >= 8 && cappedTotal < rawHourlyTotal;
  const totalPrice = cappedTotal;

  const applyDurationPreset = (hours: number) => {
    const nextEnd = new Date(startDatetime.getTime() + hours * 60 * 60 * 1000);
    setEndDateStr(toLocalDateInputValue(nextEnd));
    setEndTimeStr(toLocalTimeInputValue(nextEnd));
    if (errors.time) setErrors((prev) => ({ ...prev, time: '' }));
  };

  const validateStep = (step: number, nowMs: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      const fiveMinsAgo = nowMs - 5 * 60 * 1000;
      if (startDatetime.getTime() < fiveMinsAgo) {
        newErrors.time = 'Start time cannot be in the past';
      } else if (endDatetime <= startDatetime) {
        newErrors.time = 'End time must be after start time';
      } else if (endDatetime.getTime() - startDatetime.getTime() < 30 * 60 * 1000) {
        newErrors.time = 'Minimum booking duration is 30 minutes';
      } else if (endDatetime.getTime() - startDatetime.getTime() > 72 * 60 * 60 * 1000) {
        newErrors.time = 'Maximum booking duration is 72 hours';
      }
    }

    if (step === 2) {
      const cleanPlate = vehicleNumber.trim().toUpperCase();
      if (!cleanPlate) {
        newErrors.vehicle = 'Vehicle number is required';
      } else if (
        !/^([A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{1,4}|\d{2}\s?BH\s?\d{4}\s?[A-Z]{1,2})$/i.test(
          cleanPlate
        )
      ) {
        newErrors.vehicle = 'Enter valid vehicle number (e.g., KA 01 AB 1234)';
      }
    }

    if (step === 3) {
      if (paymentMethod === 'upi') {
        if (!upiId.trim()) {
          newErrors.upi = 'UPI ID is required';
        } else if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/.test(upiId.trim())) {
          newErrors.upi = 'Enter valid UPI ID (e.g., name@okicici)';
        }
      } else if (paymentMethod === 'card') {
        if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
          newErrors.card = 'Enter valid 16-digit card number';
        }
        const expMatch = /^(\d{2})\/(\d{2})$/.exec(cardExpiry.trim());
        if (!expMatch) {
          newErrors.expiry = 'Enter valid expiry (MM/YY)';
        } else {
          const month = Number(expMatch[1]);
          const year = 2000 + Number(expMatch[2]);
          const now = new Date();
          const expDate = new Date(year, month, 0, 23, 59, 59);
          if (month < 1 || month > 12 || expDate < now) {
            newErrors.expiry = 'Card expiry date is invalid or expired';
          }
        }
        if (!/^\d{3,4}$/.test(cardCvv.trim())) {
          newErrors.cvv = 'Enter valid 3 or 4 digit CVV';
        }
      } else if (paymentMethod === 'wallet') {
        if (walletBalance < totalPrice) {
          newErrors.wallet = `Insufficient wallet balance (${formatCurrency(walletBalance)} available)`;
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep, getNowMs())) {
      setCurrentStep((prev) => Math.min(4, prev + 1));
    }
  };

  const handleBack = () => {
    setErrors({});
    setSubmitError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    const nowMs = getNowMs();
    if (!validateStep(1, nowMs) || !validateStep(2, nowMs) || !validateStep(3, nowMs)) return;
    if (!user) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const booking: Omit<Booking, 'id' | 'qrCode' | 'createdAt' | 'status'> = {
        userId: user.id,
        spaceId: space.id,
        spaceName: space.name,
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        vehicleType: selectedVehicleType,
        startDatetime,
        endDatetime,
        durationHours: Math.round(durationHours * 10) / 10,
        totalPrice,
        hourlyRate: space.hourlyRate,
        paymentMethod,
      };

      await onBookingComplete(booking);
    } catch (error) {
      console.error('Booking failed:', error);
      setSubmitError(
        error instanceof Error ? error.message : 'Booking failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExpiryChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const minDate = toLocalDateInputValue(new Date());

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reserve Parking Spot"
      size="lg"
      closeOnEscape={!isSubmitting}
      closeOnOverlayClick={!isSubmitting}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, index) => {
            const isActive = step.id === currentStep;
            const isCompleted = step.id < currentStep;
            return (
              <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-full font-semibold text-sm transition-all',
                      isActive
                        ? 'bg-blue-600 text-white'
                        : isCompleted
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                    )}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : step.icon}
                  </div>
                  <span
                    className={cn(
                      'hidden sm:inline text-xs font-medium',
                      isActive ? 'text-blue-700' : isCompleted ? 'text-green-700' : 'text-gray-500'
                    )}
                  >
                    {step.title}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'h-1 w-8 sm:w-12 flex-shrink-0 transition-colors rounded-full',
                      isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        {submitError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="space-y-6">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">When do you need parking?</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {[
                    { label: '1 hr', hours: 1 },
                    { label: '2 hrs', hours: 2 },
                    { label: '4 hrs', hours: 4 },
                    { label: '8 hrs (Day)', hours: 8 },
                  ].map((preset) => (
                    <button
                      key={preset.hours}
                      type="button"
                      onClick={() => applyDurationPreset(preset.hours)}
                      className="px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-blue-50 hover:text-blue-700 text-gray-700 rounded-full transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDateStr}
                      min={minDate}
                      onChange={(e) => {
                        setStartDateStr(e.target.value);
                        if (e.target.value > endDateStr) setEndDateStr(e.target.value);
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={startTimeStr}
                      onChange={(e) => setStartTimeStr(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={endDateStr}
                      min={startDateStr || minDate}
                      onChange={(e) => setEndDateStr(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                    <input
                      type="time"
                      value={endTimeStr}
                      onChange={(e) => setEndTimeStr(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                {errors.time && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" /> {errors.time}
                  </p>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-blue-900">Booking Summary</h4>
                  {dailyCapApplied && <Badge variant="success" size="sm">Daily Rate Cap Applied</Badge>}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-blue-700">Location:</span>
                    <p className="font-medium text-blue-900">{space.name}</p>
                  </div>
                  <div>
                    <span className="text-blue-700">Rate:</span>
                    <p className="font-medium text-blue-900">
                      {formatCurrency(space.hourlyRate)}/hr (Day max {formatCurrency(space.dailyRate)})
                    </p>
                  </div>
                  <div>
                    <span className="text-blue-700">Duration:</span>
                    <p className="font-medium text-blue-900">{durationHours.toFixed(1)} hours</p>
                  </div>
                  <div>
                    <span className="text-blue-700">Estimated Total:</span>
                    <p className="font-bold text-blue-900 text-lg">{formatCurrency(totalPrice)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Details</h3>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vehicle Registration Number
                  </label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => {
                      setVehicleNumber(e.target.value.toUpperCase());
                      if (errors.vehicle) setErrors((prev) => ({ ...prev, vehicle: '' }));
                    }}
                    placeholder="KA 01 AB 1234"
                    className={cn(
                      'w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2',
                      errors.vehicle
                        ? 'border-red-300 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-blue-500'
                    )}
                  />
                  {errors.vehicle && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" /> {errors.vehicle}
                    </p>
                  )}
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehicle Type
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {space.vehicleTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSelectedVehicleType(type)}
                        className={cn(
                          'p-4 rounded-xl border-2 transition-all text-center flex flex-col items-center gap-1',
                          selectedVehicleType === type
                            ? 'border-blue-500 bg-blue-50 text-blue-900'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        )}
                      >
                        {vehicleIcons[type]}
                        <span className="font-medium text-sm">{vehicleLabels[type]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {savedVehicles.length > 0 && (
                  <div className="border-t border-gray-100 pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Saved Vehicles
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {savedVehicles.map((v) => {
                        const supported = space.vehicleTypes.includes(v.type);
                        return (
                          <button
                            key={v.number}
                            type="button"
                            disabled={!supported}
                            onClick={() => {
                              setVehicleNumber(v.number);
                              setSelectedVehicleType(v.type);
                              if (errors.vehicle) setErrors((prev) => ({ ...prev, vehicle: '' }));
                            }}
                            className={cn(
                              'px-4 py-2 text-sm font-medium border rounded-full transition-colors flex items-center gap-1.5',
                              supported
                                ? 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                                : 'text-gray-400 bg-gray-50 border-gray-200 cursor-not-allowed'
                            )}
                          >
                            {vehicleIcons[v.type]}
                            <span>
                              {v.number} ({vehicleLabels[v.type]})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Payment Method</h3>
                <span className="text-lg font-bold text-blue-900">
                  Total: {formatCurrency(totalPrice)}
                </span>
              </div>

              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method.value);
                      setErrors({});
                    }}
                    className={cn(
                      'w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 text-left',
                      paymentMethod === method.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
                      {method.icon}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{method.label}</p>
                      <p className="text-sm text-gray-500">{method.description}</p>
                    </div>
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                      className="w-5 h-5 text-blue-600"
                    />
                  </button>
                ))}
              </div>

              {paymentMethod === 'upi' && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
                  <Input
                    label="UPI ID"
                    placeholder="yourname@okicici"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      if (errors.upi) setErrors((prev) => ({ ...prev, upi: '' }));
                    }}
                    error={errors.upi}
                    leftIcon={<Smartphone className="w-5 h-5 text-gray-400" />}
                  />
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
                  <Input
                    label="Card Number"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                      setCardNumber(digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim());
                      if (errors.card) setErrors((prev) => ({ ...prev, card: '' }));
                    }}
                    error={errors.card}
                    leftIcon={<CreditCard className="w-5 h-5 text-gray-400" />}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Expiry (MM/YY)"
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => {
                        handleExpiryChange(e.target.value);
                        if (errors.expiry) setErrors((prev) => ({ ...prev, expiry: '' }));
                      }}
                      error={errors.expiry}
                      leftIcon={<Calendar className="w-5 h-5 text-gray-400" />}
                    />
                    <Input
                      label="CVV"
                      placeholder="123"
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                        if (errors.cvv) setErrors((prev) => ({ ...prev, cvv: '' }));
                      }}
                      error={errors.cvv}
                      leftIcon={<Shield className="w-5 h-5 text-gray-400" />}
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'wallet' && (
                <div
                  className={cn(
                    'p-4 border rounded-xl',
                    walletBalance >= totalPrice
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Wallet
                        className={cn(
                          'w-8 h-8',
                          walletBalance >= totalPrice ? 'text-green-600' : 'text-red-600'
                        )}
                      />
                      <div>
                        <p className="font-medium text-gray-900">Wallet Balance</p>
                        <p className="text-sm text-gray-700">
                          {formatCurrency(walletBalance)} available
                        </p>
                      </div>
                    </div>
                    <Badge variant={walletBalance >= totalPrice ? 'success' : 'danger'}>
                      {walletBalance >= totalPrice ? 'Sufficient Balance' : 'Insufficient Balance'}
                    </Badge>
                  </div>
                  {errors.wallet && <p className="mt-2 text-sm text-red-600">{errors.wallet}</p>}
                </div>
              )}
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Confirm Your Booking</h3>

              <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="relative w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                    <Image
                      src={space.images[0] || '/placeholder.svg'}
                      alt={space.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{space.name}</h4>
                    <p className="text-sm text-gray-500">{space.area}, Bangalore</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Vehicle</span>
                    <p className="font-medium flex items-center gap-1.5">
                      {vehicleIcons[selectedVehicleType]} {vehicleNumber} ({vehicleLabels[selectedVehicleType]})
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Payment</span>
                    <p className="font-medium uppercase">{paymentMethod}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">From</span>
                    <p className="font-medium">{formatDateTime(startDatetime)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">To</span>
                    <p className="font-medium">{formatDateTime(endDatetime)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration</span>
                    <p className="font-medium">{durationHours.toFixed(1)} hours</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Rate</span>
                    <p className="font-medium">{formatCurrency(space.hourlyRate)}/hr</p>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 flex justify-between items-baseline">
                  <span className="text-lg font-semibold text-gray-900">Total Payable</span>
                  <span className="text-2xl font-bold text-blue-900">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-green-800">
                    <p className="font-medium">Booking Confirmation</p>
                    <p>
                      You will receive a scannable QR pass for entry. Free cancellation up to 1
                      hour before start time.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between pt-4 border-t border-gray-100">
          {currentStep > 1 && (
            <Button variant="secondary" onClick={handleBack} disabled={isSubmitting}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          )}
          {currentStep < 4 ? (
            <Button onClick={handleNext} disabled={isSubmitting} className="ml-auto">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              isLoading={isSubmitting}
              className="ml-auto w-full md:w-auto"
            >
              {isSubmitting ? 'Processing Payment...' : `Confirm & Pay ${formatCurrency(totalPrice)}`}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
