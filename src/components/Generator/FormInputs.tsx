import React from 'react';
import { BUILDER_TITLES, STACK_OPTIONS } from '../../data/presets';

interface FormInputsProps {
  name: string;
  role: string;
  teamName: string;
  builderTitle: string;
  builderId: string;
  onNameChange: (name: string) => void;
  onRoleChange: (role: string) => void;
  onTeamNameChange: (team: string) => void;
  onTitleChange: (title: string) => void;
}

export const FormInputs: React.FC<FormInputsProps> = ({
  name,
  role,
  teamName,
  builderTitle,
  builderId,
  onNameChange,
  onRoleChange,
  onTeamNameChange,
  onTitleChange,
}) => {
  const displayTeam = teamName.trim() ? teamName : 'Solo builder';

  return (
    <div className="w-full space-y-4 text-left font-mono-tech">
      {/* FULL NAME */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#fcf8ec]/90 mb-1.5">
          FULL NAME
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. Jash Desai"
          className="w-full bg-[#064e2e]/90 border border-[#ffe500]/30 rounded-lg px-4 py-3 text-[#fcf8ec] text-sm focus:outline-none focus:border-[#ffe500] transition-colors"
        />
      </div>

      {/* STACK / ROLE */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#fcf8ec]/90 mb-1.5">
          STACK / ROLE
        </label>
        <select
          value={role}
          onChange={(e) => onRoleChange(e.target.value)}
          className="w-full bg-[#064e2e]/90 border border-[#ffe500]/30 rounded-lg px-4 py-3 text-[#fcf8ec] text-sm focus:outline-none focus:border-[#ffe500] transition-colors cursor-pointer appearance-none"
        >
          {STACK_OPTIONS.map((opt) => (
            <option key={opt} value={opt} className="bg-[#044326] text-[#fcf8ec]">
              {opt}
            </option>
          ))}
        </select>
      </div>

      {/* TEAM NAME */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#fcf8ec]/90 mb-1.5">
          TEAM NAME
        </label>
        <input
          type="text"
          value={teamName}
          onChange={(e) => onTeamNameChange(e.target.value)}
          placeholder="Build Ship Repeat"
          className="w-full bg-[#064e2e]/90 border border-[#ffe500]/30 rounded-lg px-4 py-3 text-[#fcf8ec] text-sm focus:outline-none focus:border-[#ffe500] transition-colors"
        />
        <p className="text-[11px] text-[#fcf8ec]/60 mt-1.5">
          Optional – shows on the card and on the verify page. Leave blank for <span className="font-bold text-[#fcf8ec]/90">Solo Builder</span>.
        </p>
      </div>

      {/* BUILDER TITLE PRESETS & CUSTOM INPUT */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#fcf8ec]/90 mb-1.5">
          BUILDER CLASS / TITLE
        </label>
        <input
          type="text"
          value={builderTitle}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="CODE WIZARD"
          className="w-full bg-[#064e2e]/90 border border-[#ffe500]/30 rounded-lg px-4 py-2.5 text-[#ffe500] font-bold text-sm focus:outline-none focus:border-[#ff007f] transition-colors mb-2"
        />
        <div className="flex flex-wrap gap-1.5">
          {BUILDER_TITLES.slice(0, 6).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onTitleChange(t)}
              className={`text-[10px] px-2.5 py-1 rounded border transition-all ${
                builderTitle.toUpperCase() === t
                  ? 'bg-[#ff007f] text-[#ffe500] border-[#ffe500] font-bold'
                  : 'bg-[#064e2e] text-[#fcf8ec]/70 border-[#ffe500]/20 hover:border-[#ffe500]/50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* 2-COLUMN READOUT GRID: BUILDER ID & TEAM */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="bg-[#064e2e]/90 border border-[#ffe500]/30 rounded-lg p-3">
          <div className="text-[10px] text-[#fcf8ec]/60 uppercase font-bold mb-1">BUILDER ID</div>
          <div className="text-xs sm:text-sm font-bold text-[#ffe500] truncate">{builderId}</div>
        </div>

        <div className="bg-[#064e2e]/90 border border-[#ffe500]/30 rounded-lg p-3">
          <div className="text-[10px] text-[#fcf8ec]/60 uppercase font-bold mb-1">TEAM</div>
          <div className="text-xs sm:text-sm font-bold text-[#ffe500] truncate">{displayTeam}</div>
        </div>
      </div>
    </div>
  );
};
