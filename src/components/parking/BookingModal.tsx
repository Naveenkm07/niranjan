'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, Car, Bike, Zap, Truck, CreditCard, Smartphone, Wallet, Calendar, Clock, MapPin, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { ParkingSpace, VehicleType, Booking, PaymentMethod } from '@/types';
import { formatCurrency, formatDateTime, getTimeSlots } from '@/lib/utils';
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

const paymentMethods: { value: PaymentMethod; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'upi', label: 'UPI', icon: <Smartphone className="w-5 h-5" />, description: 'Pay via UPI apps (GPay, PhonePe, etc.)' },
  { value: 'card', label: 'Credit/Debit Card', icon: <CreditCard className="w-5 h-5" />, description: 'Visa, Mastercard, RuPay' },
  { value: 'wallet', label: 'Wallet Balance', icon: <Wallet className="w-5 h-5" />, description: 'Use your wallet balance' },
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
  onBookingComplete: (booking: Omit<Booking, 'id' | 'qrCode' | 'createdAt' | 'status'>) => void;
}

export function BookingModal({ space, isOpen, onClose, onBookingComplete }: BookingModalProps) {
  const { bookingData, setBookingData, resetBookingData, savedVehicles, user } = useAppStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType>(space.vehicleTypes[0] || 'car');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setCurrentStep(bookingData.step || 1);
    if (bookingData.vehicleNumber) setVehicleNumber(bookingData.vehicleNumber);
    if (bookingData.vehicleType) setSelectedVehicleType(bookingData.vehicleType);
    if (bookingData.paymentMethod) setPaymentMethod(bookingData.paymentMethod);
  }, [bookingData]);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      const start = bookingData.startDatetime;
      const end = bookingData.endDatetime;
      if (!start || !end) {
        newErrors.time = 'Please select start and end time';
      } else if (end <= start) {
        newErrors.time = 'End time must be after start time';
      } else if ((end.getTime() - start.getTime()) < 30 * 60 * 1000) {
        newErrors.time = 'Minimum booking duration is 30 minutes';
      } else if ((end.getTime() - start.getTime()) > 24 * 60 * 60 * 1000) {
        newErrors.time = 'Maximum booking duration is 24 hours';
      }
    }

    if (step === 2) {
      if (!vehicleNumber.trim()) {
        newErrors.vehicle = 'Vehicle number is required';
      } else if (!/^[A-Z]{2}\s?\d{2}\s?[A-Z]{1,2}\s?\d{4}$/i.test(vehicleNumber)) {
        newErrors.vehicle = 'Enter valid vehicle number (e.g., KA 01 AB 1234)';
      }
    }

    if (step === 3) {
      if (paymentMethod === 'upi' && !upiId.trim()) {
        newErrors.upi = 'UPI ID is required';
      } else if (paymentMethod === 'card') {
        if (!cardNumber.replace(/\s/g, '').match(/^\d{16}$/)) {
          newErrors.card = 'Enter valid 16-digit card number';
        }
        if (!cardExpiry.match(/^\d{2}\/\d{2}$/)) {
          newErrors.expiry = 'Enter valid expiry (MM/YY)';
        }
        if (!cardCvv.match(/^\d{3}$/)) {
          newErrors.cvv = 'Enter valid 3-digit CVV';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setBookingData({ step: nextStep });
    }
  };

  const handleBack = () => {
    const prevStep = currentStep - 1;
    setCurrentStep(prevStep);
    setBookingData({ step: prevStep });
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;
    if (!user) return;

    setIsSubmitting(true);
    try {
      const start = bookingData.startDatetime!;
      const end = bookingData.endDatetime!;
      const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      const totalPrice = durationHours * space.hourlyRate;

      const booking: Omit<Booking, 'id' | 'qrCode' | 'createdAt' | 'status'> = {
        spaceId: space.id,
        spaceName: space.name,
        vehicleNumber: vehicleNumber.toUpperCase(),
        vehicleType: selectedVehicleType,
        startDatetime: start,
        endDatetime: end,
        durationHours,
        totalPrice,
        hourlyRate: space.hourlyRate,
        paymentMethod,
      };

      await new Promise(resolve => setTimeout(resolve, 1000));
      onBookingComplete(booking);
      resetBookingData();
      onClose();
    } catch (error) {
      console.error('Booking failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const durationHours = bookingData.startDatetime && bookingData.endDatetime
    ? (bookingData.endDatetime.getTime() - bookingData.startDatetime.getTime()) / (1000 * 60 * 60)
    : 0;
  const totalPrice = durationHours * space.hourlyRate;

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
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, index) => {
            const isActive = step.id === currentStep;
            const isCompleted = step.id < currentStep;
            return (
              <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full font-semibold text-sm transition-all',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : isCompleted
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  )}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : step.icon}
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'h-1 w-16 flex-shrink-0 transition-colors',
                      isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-6">
          {currentStep === 1 && (
            <BookingStep1
              space={space}
              bookingData={bookingData}
              setBookingData={setBookingData}
              errors={errors}
              onNext={handleNext}
            />
          )}

          {currentStep === 2 && (
            <BookingStep2
              space={space}
              vehicleNumber={vehicleNumber}
              setVehicleNumber={setVehicleNumber}
              selectedVehicleType={selectedVehicleType}
              setSelectedVehicleType={setSelectedVehicleType}
              savedVehicles={savedVehicles}
              errors={errors}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <BookingStep3
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              upiId={upiId}
              setUpiId={setUpiId}
              cardNumber={cardNumber}
              setCardNumber={setCardNumber}
              cardExpiry={cardExpiry}
              setCardExpiry={setCardExpiry}
              cardCvv={cardCvv}
              setCardCvv={setCardCvv}
              errors={errors}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 4 && (
            <BookingStep4
              space={space}
              bookingData={bookingData}
              vehicleNumber={vehicleNumber}
              selectedVehicleType={selectedVehicleType}
              paymentMethod={paymentMethod}
              totalPrice={totalPrice}
              durationHours={durationHours}
              onSubmit={handleSubmit}
              onBack={handleBack}
              isSubmitting={isSubmitting}
            />
          )}
        </div>

        <div className="flex justify-between pt-4 border-t border-gray-100">
          {currentStep > 1 && (
            <Button variant="secondary" onClick={handleBack} disabled={isSubmitting}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          )}
          {currentStep < 4 && (
            <Button onClick={handleNext} disabled={isSubmitting} className="ml-auto">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {currentStep === 4 && (
            <Button
              onClick={handleSubmit}
              isLoading={isSubmitting}
              className="ml-auto w-full md:w-auto"
            >
              {isSubmitting ? 'Processing...' : 'Confirm & Pay'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

function BookingStep1({
  space,
  bookingData,
  setBookingData,
  errors,
  onNext,
}: {
  space: ParkingSpace;
  bookingData: Partial<Booking> & { step: number };
  setBookingData: (data: Partial<Booking> & { step: number }) => void;
  errors: Record<string, string>;
  onNext: () => void;
}) {
  const [startDate, setStartDate] = useState<Date>(bookingData.startDatetime || new Date());
  const [startTime, setStartTime] = useState<Date>(bookingData.startDatetime || new Date());
  const [endDate, setEndDate] = useState<Date>(bookingData.endDatetime || new Date(Date.now() + 2 * 60 * 60 * 1000));
  const [endTime, setEndTime] = useState<Date>(bookingData.endDatetime || new Date(Date.now() + 2 * 60 * 60 * 1000));

  useEffect(() => {
    const start = new Date(startDate);
    start.setHours(startTime.getHours(), startTime.getMinutes());
    const end = new Date(endDate);
    end.setHours(endTime.getHours(), endTime.getMinutes());
    setBookingData({ startDatetime: start, endDatetime: end, step: 1 });
  }, [startDate, startTime, endDate, endTime, setBookingData]);

  const durationHours = (endDate.getTime() - startDate.getTime() + (endTime.getTime() - startTime.getTime())) / (1000 * 60 * 60);
  const totalPrice = Math.max(0, durationHours) * space.hourlyRate;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">When do you need parking?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate.toISOString().split('T')[0]}
              onChange={(e) => setStartDate(new Date(e.target.value))}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
            <input
              type="time"
              value={startTime.toTimeString().slice(0, 5)}
              onChange={(e) => setStartTime(new Date(`2000-01-01T${e.target.value}`))}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={endDate.toISOString().split('T')[0]}
              onChange={(e) => setEndDate(new Date(e.target.value))}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
            <input
              type="time"
              value={endTime.toTimeString().slice(0, 5)}
              onChange={(e) => setEndTime(new Date(`2000-01-01T${e.target.value}`))}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        {errors.time && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" /> {errors.time}
          </p>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h4 className="font-semibold text-blue-900 mb-3">Booking Summary</h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-blue-700">Location:</span>
            <p className="font-medium text-blue-900">{space.name}</p>
          </div>
          <div>
            <span className="text-blue-700">Rate:</span>
            <p className="font-medium text-blue-900">{formatCurrency(space.hourlyRate)}/hr</p>
          </div>
          <div>
            <span className="text-blue-700">Duration:</span>
            <p className="font-medium text-blue-900">{Math.max(0, durationHours).toFixed(1)} hours</p>
          </div>
          <div>
            <span className="text-blue-700">Estimated Total:</span>
            <p className="font-bold text-blue-900 text-lg">{formatCurrency(totalPrice)}</p>
          </div>
        </div>
      </div>

      <Button onClick={onNext} className="w-full" disabled={!!errors.time}>
        Continue
      </Button>
    </div>
  );
}

function BookingStep2({
  space,
  vehicleNumber,
  setVehicleNumber,
  selectedVehicleType,
  setSelectedVehicleType,
  savedVehicles,
  errors,
  onNext,
  onBack,
}: {
  space: ParkingSpace;
  vehicleNumber: string;
  setVehicleNumber: (v: string) => void;
  selectedVehicleType: VehicleType;
  setSelectedVehicleType: (v: VehicleType) => void;
  savedVehicles: { number: string; type: VehicleType }[];
  errors: Record<string, string>;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Details</h3>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Number</label>
          <input
            type="text"
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Type</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {space.vehicleTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedVehicleType(type)}
                className={cn(
                  'p-4 rounded-xl border-2 transition-all text-center',
                  selectedVehicleType === type
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <div className="text-3xl mb-1">{vehicleIcons[type]}</div>
                <div className="font-medium capitalize">{vehicleLabels[type]}</div>
              </button>
            ))}
          </div>
        </div>

        {savedVehicles.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Saved Vehicles</label>
            <div className="flex flex-wrap gap-2">
              {savedVehicles.map((v) => (
                <button
                  key={v.number}
                  type="button"
                  onClick={() => { setVehicleNumber(v.number); setSelectedVehicleType(v.type); }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                >
                  {vehicleIcons[v.type]} {v.number} ({vehicleLabels[v.type]})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={onNext} disabled={!!errors.vehicle}>Continue</Button>
      </div>
    </div>
  );
}

function BookingStep3({
  paymentMethod,
  setPaymentMethod,
  upiId,
  setUpiId,
  cardNumber,
  setCardNumber,
  cardExpiry,
  setCardExpiry,
  cardCvv,
  setCardCvv,
  errors,
  onNext,
  onBack,
}: {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (v: PaymentMethod) => void;
  upiId: string;
  setUpiId: (v: string) => void;
  cardNumber: string;
  setCardNumber: (v: string) => void;
  cardExpiry: string;
  setCardExpiry: (v: string) => void;
  cardCvv: string;
  setCardCvv: (v: string) => void;
  errors: Record<string, string>;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Payment Method</h3>

      <div className="space-y-3">
        {paymentMethods.map((method) => (
          <button
            key={method.value}
            type="button"
            onClick={() => setPaymentMethod(method.value)}
            className={cn(
              'w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4',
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
              className="w-5 h-5 text-blue-600"
            />
          </button>
        ))}
      </div>

      {paymentMethod === 'upi' && (
        <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
          <Input
            label="UPI ID"
            placeholder="yourname@upi"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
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
            onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim())}
            error={errors.card}
            leftIcon={<CreditCard className="w-5 h-5 text-gray-400" />}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry (MM/YY)"
              placeholder="12/25"
              value={cardExpiry}
              onChange={(e) => setCardExpiry(e.target.value.replace(/(\d{2})(\d)/, '$1/$2'))}
              error={errors.expiry}
              leftIcon={<Calendar className="w-5 h-5 text-gray-400" />}
            />
            <Input
              label="CVV"
              placeholder="123"
              type="password"
              value={cardCvv}
              onChange={(e) => setCardCvv(e.target.value)}
              error={errors.cvv}
              leftIcon={<Shield className="w-5 h-5 text-gray-400" />}
            />
          </div>
        </div>
      )}

      {paymentMethod === 'wallet' && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wallet className="w-8 h-8 text-green-600" />
              <div>
                <p className="font-medium text-green-900">Wallet Balance</p>
                <p className="text-sm text-green-700">₹2,450.00 available</p>
              </div>
            </div>
            <Badge variant="success">Sufficient Balance</Badge>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={onNext} disabled={!!errors.upi || !!errors.card || !!errors.expiry || !!errors.cvv}>
          Continue
        </Button>
      </div>
    </div>
  );
}

function BookingStep4({
  space,
  bookingData,
  vehicleNumber,
  selectedVehicleType,
  paymentMethod,
  totalPrice,
  durationHours,
  onSubmit,
  onBack,
  isSubmitting,
}: {
  space: ParkingSpace;
  bookingData: Partial<Booking> & { step: number };
  vehicleNumber: string;
  selectedVehicleType: VehicleType;
  paymentMethod: PaymentMethod;
  totalPrice: number;
  durationHours: number;
  onSubmit: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}) {
  const paymentLabels = { upi: 'UPI', card: 'Card', wallet: 'Wallet' };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Confirm Your Booking</h3>

      <div className="bg-gray-50 rounded-xl p-6">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
              <img src={space.images[0]} alt={space.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900">{space.name}</h4>
              <p className="text-sm text-gray-500">{space.area}, Bangalore</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Vehicle</span>
              <p className="font-medium flex items-center gap-1">
                {vehicleIcons[selectedVehicleType]} {vehicleNumber} ({vehicleLabels[selectedVehicleType]})
              </p>
            </div>
            <div>
              <span className="text-gray-500">Payment</span>
              <p className="font-medium capitalize">{paymentLabels[paymentMethod]}</p>
            </div>
            <div>
              <span className="text-gray-500">From</span>
              <p className="font-medium">{bookingData.startDatetime ? formatDateTime(bookingData.startDatetime) : '-'}</p>
            </div>
            <div>
              <span className="text-gray-500">To</span>
              <p className="font-medium">{bookingData.endDatetime ? formatDateTime(bookingData.endDatetime) : '-'}</p>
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
            <span className="text-lg font-semibold text-gray-900">Total</span>
            <span className="text-2xl font-bold text-blue-900">{formatCurrency(totalPrice)}</span>
          </div>
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-green-800">
            <p className="font-medium">Booking Confirmation</p>
            <p>You will receive a QR code for entry. Cancellation up to 1 hour before start time for full refund.</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack} disabled={isSubmitting}>Back</Button>
        <Button onClick={onSubmit} isLoading={isSubmitting} className="w-full md:w-auto ml-auto">
          {isSubmitting ? 'Processing Payment...' : 'Confirm & Pay'}
        </Button>
      </div>
    </div>
  );
}