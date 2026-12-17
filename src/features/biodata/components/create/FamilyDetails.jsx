import React from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import ChipSelector from '@/components/ui/ChipSelector';
import {
  FAMILY_TYPE_OPTIONS,
  FAMILY_STATUS_OPTIONS,
  FAMILY_INCOME_OPTIONS,
  FAMILY_VALUES_CHIPS,
} from '../../constants/biodataConstants';
import FormInput from '../shared/FormInput';
import FormSelect from '../shared/FormSelect';
import FormTextarea from '../shared/FormTextarea';
import NumberStepper from '../shared/NumberStepper';
import SectionHeader from '../shared/SectionHeader';

export default function FamilyDetails({
  register,
  errors,
  t,
  lang,
  siblings,
  setSiblings,
  brothersCount,
  setBrothersCount,
  sistersCount,
  setSistersCount,
  marriedSiblings,
  setMarriedSiblings,
  familyValues,
  setFamilyValues,
  familyDescription,
  setFamilyDescription,
}) {
  const addSibling = () => setSiblings([...siblings, { name: '', role: '', married: false }]);
  const removeSibling = (index) => setSiblings(siblings.filter((_, i) => i !== index));
  const updateSibling = (index, field, value) => {
    setSiblings(siblings.map((sib, i) => (i === index ? { ...sib, [field]: value } : sib)));
  };

  return (
    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
      <SectionHeader title={lang === 'hi' ? 'माता-पिता' : 'Parents'} />

      <FormInput
        label={t('fatherName')}
        name="familyInfo.fatherName"
        register={register}
        errors={errors.familyInfo}
        placeholder={t('fatherNamePlaceholder')}
        lang={lang}
      />
      <FormInput
        label={t('fatherOccupation')}
        name="familyInfo.fatherOccupation"
        register={register}
        errors={errors.familyInfo}
        placeholder={t('fatherOccupationPlaceholder')}
        lang={lang}
      />
      <FormInput
        label={t('motherName')}
        name="familyInfo.motherName"
        register={register}
        errors={errors.familyInfo}
        placeholder={t('motherNamePlaceholder')}
        lang={lang}
      />
      <FormInput
        label={t('motherOccupation')}
        name="familyInfo.motherOccupation"
        register={register}
        errors={errors.familyInfo}
        placeholder={t('motherOccupationPlaceholder')}
        lang={lang}
      />

      <SectionHeader title={lang === 'hi' ? 'पारिवारिक विवरण' : 'Family Details'} />

      <FormInput
        label={t('nativePlace')}
        name="familyInfo.nativePlace"
        register={register}
        errors={errors.familyInfo}
        placeholder={t('nativePlaceholder')}
        lang={lang}
      />
      <FormSelect
        label={t('familyType')}
        name="familyInfo.familyType"
        register={register}
        errors={errors.familyInfo}
        options={FAMILY_TYPE_OPTIONS}
        lang={lang}
      />
      <FormSelect
        label={t('familyStatus')}
        name="familyInfo.familyStatus"
        register={register}
        errors={errors.familyInfo}
        options={FAMILY_STATUS_OPTIONS}
        lang={lang}
      />
      <FormSelect
        label={t('familyIncome')}
        name="familyInfo.familyIncome"
        register={register}
        errors={errors.familyInfo}
        options={FAMILY_INCOME_OPTIONS}
        lang={lang}
      />

      <SectionHeader title={lang === 'hi' ? 'भाई-बहन' : 'Siblings'} />

      <NumberStepper label={t('brothers')} value={brothersCount} onChange={setBrothersCount} />
      <NumberStepper label={t('sisters')} value={sistersCount} onChange={setSistersCount} />
      <NumberStepper
        label={t('marriedSiblings')}
        value={marriedSiblings}
        onChange={setMarriedSiblings}
      />

      <div className="sm:col-span-2">
        <ChipSelector
          label={t('familyValues')}
          options={FAMILY_VALUES_CHIPS}
          value={familyValues}
          onChange={setFamilyValues}
          placeholder={lang === 'hi' ? 'मूल्य लिखें...' : 'Type a value...'}
        />
      </div>

      <div className="sm:col-span-2">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#ffebce]">
            {t('siblings')} ({lang === 'hi' ? 'विस्तृत' : 'Detailed'})
          </span>
          <button
            type="button"
            onClick={addSibling}
            className="text-yellow-500 hover:text-yellow-300 text-xs flex items-center gap-1 transition-colors min-h-[36px] px-2"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t('addSibling')}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {siblings.map((sib, i) => (
            <div key={i} className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
              <input
                type="text"
                value={sib.name || ''}
                onChange={(e) => updateSibling(i, 'name', e.target.value)}
                placeholder={t('siblingName')}
                aria-label={`${t('siblingName')} ${i + 1}`}
                className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl bg-[#210b15] border border-[#996472] text-white placeholder-[#ba9fa6] text-base sm:text-sm focus:outline-none focus:border-yellow-500/80"
              />
              <input
                type="text"
                value={sib.role || ''}
                onChange={(e) => updateSibling(i, 'role', e.target.value)}
                placeholder={t('siblingRole')}
                aria-label={`${t('siblingRole')} ${i + 1}`}
                className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl bg-[#210b15] border border-[#996472] text-white placeholder-[#ba9fa6] text-base sm:text-sm focus:outline-none focus:border-yellow-500/80"
              />
              <button
                type="button"
                onClick={() => updateSibling(i, 'married', !sib.married)}
                title={t('siblingMarried')}
                aria-label={t('siblingMarried')}
                aria-pressed={Boolean(sib.married)}
                className={`flex-shrink-0 w-10 h-10 rounded-xl border text-xs font-bold transition-all ${
                  sib.married
                    ? 'bg-yellow-600/20 border-yellow-500/60 text-yellow-300'
                    : 'bg-[#210b15] border-[#996472] text-gray-300 hover:text-white'
                }`}
              >
                {sib.married ? '✓' : 'M'}
              </button>
              <button
                type="button"
                onClick={() => removeSibling(i)}
                aria-label={`Remove sibling ${i + 1}`}
                className="text-red-400 hover:text-red-300 transition-colors flex-shrink-0 p-2 min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="sm:col-span-2">
        <FormTextarea
          label={t('familyDescription')}
          value={familyDescription}
          onChange={setFamilyDescription}
          placeholder={t('familyDescriptionPlaceholder')}
          field="familyDescription"
          rows={3}
          lang={lang}
        />
      </div>
    </div>
  );
}
