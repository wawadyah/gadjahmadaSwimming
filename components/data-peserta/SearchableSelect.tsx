'use client'
import React, { useState, useRef, useEffect } from 'react'
import { Icon } from '@iconify/react'

export interface SearchableOption {
  id: string
  name: string
}

interface SearchableSelectProps {
  placeholder: string
  value: string // nama yang sedang terpilih (ditampilkan)
  options: SearchableOption[]
  onSearch: (query: string) => void // dipanggil saat user mengetik (untuk fetch async)
  onSelect: (option: SearchableOption) => void
  disabled?: boolean
  isLoading?: boolean
  errorMessage?: string | null
  allowFreeText?: boolean // jika true, user boleh mengetik bebas tanpa pilih dari list (fallback mode)
  onFreeTextChange?: (text: string) => void
  onBlur?: () => void
}

export default function SearchableSelect({
  placeholder,
  value,
  options,
  onSearch,
  onSelect,
  disabled,
  isLoading,
  errorMessage,
  allowFreeText,
  onFreeTextChange,
  onBlur,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setQuery(value)
  }, [value])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (val: string) => {
    setQuery(val)
    setIsOpen(true)
    onSearch(val)
    if (allowFreeText) onFreeTextChange?.(val)
  }

  const handleSelect = (opt: SearchableOption) => {
    setQuery(opt.name)
    setIsOpen(false)
    onSelect(opt)
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        value={query}
        disabled={disabled}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => onBlur?.()}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full border-b-2 border-gray-100 py-3 pr-7 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <Icon
        icon={isLoading ? 'mdi:loading' : 'mdi:chevron-down'}
        className={`absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 text-lg ${isLoading ? 'animate-spin' : ''}`}
      />

      {isOpen && !disabled && (
        <div className="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto bg-white border border-gray-100 rounded-xl shadow-lg">
          {errorMessage ? (
            <div className="px-4 py-3 text-xs text-amber-600 font-medium flex items-start gap-x-2">
              <Icon icon="mdi:alert-outline" className="text-base flex-shrink-0 mt-0.5" />
              <span>{errorMessage}{allowFreeText ? ' — silakan ketik manual.' : ''}</span>
            </div>
          ) : isLoading ? (
            <div className="px-4 py-3 text-xs text-gray-400">Memuat...</div>
          ) : options.length === 0 ? (
            <div className="px-4 py-3 text-xs text-gray-400">
              {query.length < 3 ? 'Ketik minimal 3 karakter' : 'Tidak ada hasil ditemukan'}
              {allowFreeText && query.length >= 3 && (
                <button
                  type="button"
                  onClick={() => { setIsOpen(false); onFreeTextChange?.(query) }}
                  className="block mt-1.5 text-[#198182] font-bold hover:underline"
                >
                  Gunakan "{query}" sebagai input manual
                </button>
              )}
            </div>
          ) : (
            options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt)}
                className="w-full text-left px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-[#E6F3F3] hover:text-[#198182] transition-colors"
              >
                {opt.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
