'use client'
import React, { useState, useEffect } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Icon } from '@iconify/react'
import { Skeleton } from '@/components/ui/loading'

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
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)

  useEffect(() => {
    setQuery(value)
  }, [value])

  const matchedOption =
    options.find((opt) => opt.name.trim().toLowerCase() === value.trim().toLowerCase()) ?? null
  const selectedOption: SearchableOption | null =
    matchedOption ?? (allowFreeText && value.trim() ? { id: '__freetext__', name: value } : null)

  return (
    <Combobox.Root<SearchableOption>
      items={options}
      value={selectedOption}
      inputValue={query}
      open={open && !disabled}
      onOpenChange={(nextOpen) => setOpen(nextOpen)}
      disabled={disabled}
      filter={null}
      itemToStringLabel={(item) => item?.name ?? ''}
      isItemEqualToValue={(a, b) => a?.id === b?.id}
      onInputValueChange={(nextValue, details) => {
        if (details.reason === 'input-change' || details.reason === 'input-clear') {
          setQuery(nextValue)
          setOpen(true)
          onSearch(nextValue)
          if (allowFreeText) onFreeTextChange?.(nextValue)
        } else if (details.reason === 'item-press') {
          setQuery(nextValue)
        }
      }}
      onValueChange={(selected) => {
        if (selected) {
          setQuery(selected.name)
          setOpen(false)
          onSelect(selected)
        }
      }}
    >
      <div className="relative flex items-center">
        <Combobox.Input
          placeholder={placeholder}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onBlur={() => onBlur?.()}
          aria-busy={Boolean(isLoading)}
          className="w-full min-h-11 border-b-2 border-gray-100 py-3 pr-9 focus:border-[#198182] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#198182]/30 transition-colors placeholder:text-gray-300 font-medium text-sm text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent"
        />
        <Combobox.Trigger
          aria-label={`Buka pilihan ${placeholder}`}
          className="absolute right-0 top-1/2 -translate-y-1/2 min-w-9 min-h-9 flex items-center justify-center text-gray-400 hover:text-[#198182] cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#198182] rounded-lg"
        >
          <Icon
            icon={isLoading ? 'mdi:loading' : 'mdi:chevron-down'}
            className={`text-lg transition-transform ${open ? 'rotate-180' : ''} ${isLoading ? 'animate-spin motion-reduce:animate-none' : ''}`}
          />
        </Combobox.Trigger>
      </div>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-[100]">
          <Combobox.Popup className="w-[var(--anchor-width)] max-w-[calc(100vw-2rem)] max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl focus:outline-none">
            {errorMessage ? (
              <div role="status" className="px-4 py-3 text-xs text-amber-600 font-medium flex items-start gap-x-2">
                <Icon icon="mdi:alert-outline" className="text-base flex-shrink-0 mt-0.5" />
                <span>{errorMessage}{allowFreeText ? ' — silakan ketik manual.' : ''}</span>
              </div>
            ) : isLoading ? (
              <div className="p-3 space-y-2" aria-busy="true">
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
                <Skeleton className="h-4 w-2/3 rounded" />
              </div>
            ) : (
              <>
                <Combobox.Empty className="px-4 py-3 text-xs text-gray-400 empty:hidden">
                  {query.length < 3 ? 'Ketik minimal 3 karakter' : 'Tidak ada hasil ditemukan'}
                  {allowFreeText && query.length >= 3 && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setOpen(false)
                        onFreeTextChange?.(query)
                      }}
                      className="block mt-2 min-h-10 px-3 py-1.5 rounded-lg bg-[#E6F3F3] text-[#198182] font-bold hover:bg-[#d1ecec] transition-colors cursor-pointer"
                    >
                      Gunakan &ldquo;{query}&rdquo; sebagai input manual
                    </button>
                  )}
                </Combobox.Empty>
                <Combobox.List className="py-1">
                  {(opt: SearchableOption) => (
                    <Combobox.Item
                      key={opt.id}
                      value={opt}
                      className="w-full min-h-11 flex items-center justify-between gap-2 text-left px-4 py-2.5 text-sm font-medium text-gray-700 cursor-pointer select-none outline-none data-[highlighted]:bg-[#E6F3F3] data-[highlighted]:text-[#198182] data-[selected]:font-bold data-[selected]:text-[#124747]"
                    >
                      <span className="truncate">{opt.name}</span>
                      <Combobox.ItemIndicator className="text-[#198182] shrink-0">
                        <Icon icon="mdi:check" className="text-base" />
                      </Combobox.ItemIndicator>
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </>
            )}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
