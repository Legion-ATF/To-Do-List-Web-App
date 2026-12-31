import { describe, expect, it } from 'vitest'
import { mapRepositoryError, repositoryFailure, repositorySuccess } from './errors'

describe('repository error handling', () => {
  it('maps permission errors to a safe message', () => {
    const result = mapRepositoryError({
      code: '42501',
      message: 'Sensitive database details',
    })

    expect(result.code).toBe('PERMISSION_DENIED')
    expect(result.message).not.toContain('Sensitive database details')
  })

  it('maps missing records to NOT_FOUND', () => {
    expect(mapRepositoryError({ code: 'PGRST116' }).code).toBe('NOT_FOUND')
  })

  it('maps database constraint errors safely', () => {
    expect(mapRepositoryError({ code: '23514' }).code).toBe('CONSTRAINT_VIOLATION')
  })

  it('maps network TypeErrors safely', () => {
    expect(mapRepositoryError(new TypeError('Network request failed')).code).toBe(
      'NETWORK_ERROR',
    )
  })

  it('uses a generic safe message for unknown errors', () => {
    const result = mapRepositoryError(new Error('Internal server details'))

    expect(result.code).toBe('UNKNOWN_ERROR')
    expect(result.message).not.toContain('Internal server details')
  })

  it('creates a predictable failure result', () => {
    expect(repositoryFailure('VALIDATION_ERROR')).toEqual({
      data: null,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please check the information and try again.',
      },
    })
  })

  it('creates a successful result', () => {
    expect(repositorySuccess('saved')).toEqual({
      data: 'saved',
      error: null,
    })
  })
})
