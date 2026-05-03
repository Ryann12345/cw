import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockContactRecords } from '../data/mockData'
import dayjs from 'dayjs'

export const useContactsStore = defineStore('contacts', () => {
  const records = ref([...mockContactRecords])
  const filterPetId = ref(null)
  const filterResult = ref('all')
  const sortBy = ref('latest')

  const filteredRecords = computed(() => {
    let result = [...records.value]

    if (filterPetId.value) {
      result = result.filter(r => r.petId === filterPetId.value)
    }

    if (filterResult.value !== 'all') {
      result = result.filter(r => r.result === filterResult.value)
    }

    if (sortBy.value === 'latest') {
      result.sort((a, b) => dayjs(b.contactTime).valueOf() - dayjs(a.contactTime).valueOf())
    } else if (sortBy.value === 'oldest') {
      result.sort((a, b) => dayjs(a.contactTime).valueOf() - dayjs(b.contactTime).valueOf())
    }

    return result
  })

  const stats = computed(() => ({
    total: records.value.length,
    found: records.value.filter(r => r.result === 'found').length,
    useful: records.value.filter(r => r.result === 'useful').length,
    invalid: records.value.filter(r => r.result === 'invalid').length
  }))

  function addRecord(recordData) {
    const newRecord = {
      id: `contact_${Date.now()}`,
      ...recordData,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm')
    }
    records.value.unshift(newRecord)
    return newRecord
  }

  function updateRecord(recordId, updates) {
    const index = records.value.findIndex(r => r.id === recordId)
    if (index !== -1) {
      records.value[index] = { ...records.value[index], ...updates }
    }
  }

  function getRecordById(recordId) {
    return records.value.find(r => r.id === recordId)
  }

  function getRecordsByPetId(petId) {
    return records.value.filter(r => r.petId === petId)
  }

  function getRecordsByClueId(clueId) {
    return records.value.filter(r => r.clueId === clueId)
  }

  function setFilterPetId(petId) {
    filterPetId.value = petId
  }

  function setFilterResult(result) {
    filterResult.value = result
  }

  function setSortBy(sort) {
    sortBy.value = sort
  }

  return {
    records,
    filterPetId,
    filterResult,
    sortBy,
    filteredRecords,
    stats,
    addRecord,
    updateRecord,
    getRecordById,
    getRecordsByPetId,
    getRecordsByClueId,
    setFilterPetId,
    setFilterResult,
    setSortBy
  }
})
