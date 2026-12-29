import './styles.css'

import { Home as HomeIcon } from '@mui/icons-material'
import { Box, IconButton, Typography } from '@mui/material'
import React, { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { request } from 'utils/request'

import { isRoundJournal } from '../../roundVenue'
import { selectCount } from '../../slice/selectors'
import { OnlineCalls } from './OnlineCalls'
import { mountRoundCalls } from './roundPanel'

function RoundControls({ refresh }: { refresh: () => void }) {
    const dock = useRef<HTMLDivElement>(null)
    const currentRefresh = useRef(refresh)
    currentRefresh.current = refresh
    useEffect(() => {
        if (dock.current) return mountRoundCalls(dock.current, request, () => currentRefresh.current())
    }, [])
    return <div ref={dock} style={{ flexShrink: 0, position: 'relative', zIndex: 12 }} />
}

export const ControlBlock: React.FC<{ place?: string; refresh: () => void }> = ({ place, refresh }) => {
    const venue = isRoundJournal(place) ? 'round' : window.location.hostname.split('.')[0]
    const enabled =
        isRoundJournal(place) ||
        (process.env.REACT_APP_PROJECT_TYPE === 'personal' &&
            window.location.hostname === 'hrzn.broni.site' &&
            venue === place)
    const count = useSelector(selectCount)

    return (
        <Box
            sx={{
                display: 'flex',
                px: 1,
                alignItems: 'center',
                gap: 1,
                flexShrink: 0,
                height: process.env.REACT_APP_PROJECT_TYPE === 'corp' ? 56 : 36,
                justifyContent: process.env.REACT_APP_PROJECT_TYPE === 'corp' ? 'space-between' : 'center',
                position: 'relative',
            }}
        >
            {process.env.REACT_APP_PROJECT_TYPE === 'corp' && (
                <IconButton color="info" href="/">
                    <HomeIcon />
                </IconButton>
            )}
            <Box
                sx={{
                    display: 'flex',
                    gap: 1,
                    minWidth: 0,
                    whiteSpace: 'nowrap',
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                    ...(enabled
                        ? {
                              margin: '0 auto',
                              '@media(max-width:500px)': {
                                  display: 'grid',
                                  gridTemplateColumns: 'auto auto',
                                  gap: '0 6px',
                                  '& *': { fontSize: '11px!important', lineHeight: '15px!important' },
                              },
                          }
                        : {}),
                }}
            >
                <Box>
                    <Typography variant="caption">Всего:</Typography>
                    <Typography variant="body3">{count.hookah}</Typography>
                </Box>

                <Box>
                    <Typography variant="caption">Експресс:</Typography>
                    <Typography variant="body3">{count.express}</Typography>
                </Box>

                <Box>
                    <Typography variant="caption">Авторских:</Typography>
                    <Typography variant="body3">{count.author}</Typography>
                </Box>

                <Box>
                    <Typography variant="caption">Чайных:</Typography>
                    <Typography variant="body3">{count.tea}</Typography>
                </Box>
            </Box>
            {enabled &&
                (venue === 'round' ? (
                    <RoundControls refresh={refresh} />
                ) : (
                    <OnlineCalls venue={venue} refresh={refresh} />
                ))}
        </Box>
    )
}
