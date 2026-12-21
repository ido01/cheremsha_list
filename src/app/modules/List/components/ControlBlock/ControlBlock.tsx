import './styles.css'

import { Home as HomeIcon } from '@mui/icons-material'
import { Box, IconButton, Typography } from '@mui/material'
import React from 'react'
import { useSelector } from 'react-redux'

import { selectCount } from '../../slice/selectors'

import { OnlineCalls } from './OnlineCalls'

export const ControlBlock: React.FC<{ place?: string; refresh: () => void }> = ({ place, refresh }) => {
    const venue = window.location.hostname.split('.')[0]
    const enabled =
        process.env.REACT_APP_PROJECT_TYPE === 'personal' &&
        ['round.broni.site', 'hrzn.broni.site'].includes(window.location.hostname) &&
        venue === place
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
            {enabled && <OnlineCalls venue={venue} refresh={refresh} />}
        </Box>
    )
}
