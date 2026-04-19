import React from 'react'
import { Label } from '../ui/label';

interface ConsultationStepInterface {
  consultationType: string;
  setConsultationType: (type: string) => void;
  symptoms: string;
  setSymptoms: (symptoms: string) => void;
  doctorFees: number;
  onBack: () => void;
  onContinue: () => void;
}

function ConsultationStep(
  {
    consultationType,
    setConsultationType,
    symptoms,
    setSymptoms,
    doctorFees,
    onBack,
    onContinue,
  }: ConsultationStepInterface
) {





  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-6">
          Consultation Details
        </h3>

        <div className="mb-8">
          <Label className="text-base font-semibold mb-4 block">
            Select Consultation Type
          </Label>

          <div>
            
          </div>
        </div>
      </div>

    </div>
  )
}

export default ConsultationStep
