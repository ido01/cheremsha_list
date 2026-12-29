import { Air as AirIcon, TableBar as TableBarIcon } from '@mui/icons-material'
import { Box, SxProps, Theme, Typography } from '@mui/material'
import { Colors, DottedColors, EmojiColors } from 'app/modules/List/constants'
import { listsActions } from 'app/modules/List/slice'
import { convertTimeToText, curretnTime } from 'app/modules/List/utils'
import { selectLastReservationById } from 'app/modules/Reservation/slice/selectors'
import React, { useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IReservationItemStatus, IReservationMapping, IReservationStatus, ITableIndex } from 'types/ITable'

export const ReservationItem: React.FC<{
    reservation: IReservationMapping
    minWidth: number
    heightItem: number
    currentTime: number
    places: number
    free: boolean
    isChairVisible: boolean
    tableIndex: ITableIndex
}> = ({ reservation, minWidth, heightItem, currentTime, places, free, tableIndex, isChairVisible = false }) => {
    const dispatch = useDispatch()
    const getLastReservation = useSelector(selectLastReservationById)
    const lastReservation = getLastReservation(reservation.id)

    const top = useMemo(() => {
        if (!free) {
            return 4
        }
        let calcTop = 4 + ((reservation.start_table - 1) * (heightItem - 8)) / places
        if (heightItem - calcTop < 22) {
            calcTop = heightItem - 22
        }
        return calcTop
    }, [reservation, free])

    const itemHeightDefault = heightItem - 8

    const itemHeight = useMemo(() => {
        if (free) {
            const calcHeight = (reservation.guests * (heightItem - 8)) / places
            return calcHeight < 18 ? 18 : calcHeight
        }
        return itemHeightDefault
    }, [reservation, heightItem, free, places, itemHeightDefault])

    const dangerStart = useMemo(() => {
        return free ? 0 : reservation.startCrossMinutes * minWidth
    }, [reservation, minWidth])

    const crossWidth = useMemo(() => {
        return reservation.crossDelay ? reservation.crossDelay * minWidth : 0
    }, [reservation, minWidth])

    const dangerEnd = useMemo(() => {
        return free ? 0 : reservation.endCrossMinutes * minWidth
    }, [reservation, minWidth])

    const start = useMemo(() => {
        return (curretnTime(reservation.start, -1, 12) + 30) * minWidth + 4 + dangerStart
    }, [reservation, dangerStart, minWidth])

    const end = useMemo(() => {
        return (
            (curretnTime(reservation.status === 'close' ? reservation.close : reservation.end, 0, 12) + 30) * minWidth +
            4 -
            start -
            dangerEnd
        )
    }, [reservation, dangerStart, minWidth, dangerEnd, start])

    const startTime = useMemo(() => {
        return curretnTime(reservation.start)
    }, [reservation])

    const mainStartTime = useMemo(() => {
        return curretnTime(reservation.main_start)
    }, [reservation])

    const endTime = useMemo(() => {
        return curretnTime(reservation.end)
    }, [reservation])

    const statusPosition = useMemo(() => {
        return (currentTime - startTime) * minWidth - 108
    }, [currentTime, startTime, minWidth])

    const reservationStatus = useMemo(() => {
        if (reservation.status === 'init' && currentTime > startTime) {
            return 'late' as IReservationStatus
        } else if (
            reservation.status === 'active' &&
            currentTime > endTime &&
            (!reservation.cid || reservation.cid === '0')
        ) {
            return 'delay' as IReservationStatus
        }
        return reservation.status
    }, [reservation, currentTime])

    const online =
        /^(okr19|hrz19)-/.test(reservation.uniq) ||
        /^Сайт (Окружения|HORIZON) · звонок подтверждён/.test(reservation.comment)
    const highlightOnline = online && reservationStatus === 'init'
    const currentColor = useMemo(() => {
        return highlightOnline ? '#FF91BC' : Colors[reservationStatus]
    }, [reservationStatus, highlightOnline])

    const currentDottedColor = useMemo(() => {
        return highlightOnline ? '#DB518D44' : DottedColors[reservationStatus]
    }, [reservationStatus, highlightOnline])

    const currentEmojiColor = useMemo(() => {
        return EmojiColors[reservationStatus]
    }, [reservationStatus])

    const currentTableTimestamp = useMemo(() => {
        if (reservationStatus !== 'active' && reservationStatus !== 'delay') {
            return -1
        }
        return currentTime - mainStartTime
    }, [currentTime, reservationStatus, mainStartTime])

    const currentTableTime = useMemo(() => {
        if (currentTableTimestamp < 0) return ''

        const hour = Math.floor(currentTableTimestamp / 60)
        const minute = currentTableTimestamp % 60
        return convertTimeToText({
            hour,
            minute,
        })
    }, [currentTableTimestamp])

    const filterHookah = useMemo(() => {
        return reservation.items //.filter((item) => item.position !== 'tea')
    }, [reservation])

    const nameSize = useMemo(() => {
        return reservation.name.length * 10 + 8 + (online ? 18 : 0)
    }, [reservation, online])

    const rightPositionStatus = useMemo(() => {
        let size = 236
        reservation.items
            .filter((item) => item.position !== 'tea')
            .forEach((item) => {
                if (item.position === 'hookah') {
                    size += 10
                } else {
                    size += 20
                }
            })
        return size
    }, [reservation])

    const currentHookahTimestamp = useMemo(() => {
        if (reservationStatus !== 'active' && reservationStatus !== 'delay') return -1
        if (!filterHookah.length) return -1

        const hookah = filterHookah[filterHookah.length - 1]

        const hookahTimeHour = hookah.time.hour > 10 ? hookah.time.hour : hookah.time.hour + 24
        const startTime = hookahTimeHour * 60 + hookah.time.minute
        return currentTime - startTime
    }, [currentTime, filterHookah, reservationStatus])

    const currentHookahTime = useMemo(() => {
        if (currentHookahTimestamp < 0) return ''

        const hour = Math.floor(currentHookahTimestamp / 60)
        const minute = currentHookahTimestamp % 60
        return convertTimeToText({
            hour,
            minute,
        })
    }, [currentHookahTimestamp])

    const handleClick = () => {
        if (!free) {
            dispatch(listsActions.showModal(lastReservation || reservation))
        } else {
            dispatch(listsActions.showFree(reservation.tid))
        }
    }

    const heightReplaceDown = useMemo(() => {
        return (tableIndex[reservation.tid] - tableIndex[reservation.ptid]) * heightItem
    }, [heightItem, reservation])

    const heightReplaceUp = useMemo(() => {
        return (tableIndex[reservation.tid] - tableIndex[reservation.ctid]) * heightItem
    }, [heightItem, reservation])

    const bottomPosition = useMemo(() => {
        return itemHeight / 2 - 1
    }, [itemHeight])

    const getScheme = (position: IReservationItemStatus) => {
        if (position === 'hookah') {
            return {
                width: '2px',
                height: '12px',
                backgroundColor: '#fff',
                borderRadius: '2px',
            }
        } else if (position === 'author') {
            return {
                width: '12px',
                height: '12px',
                backgroundColor: '#fff',
                borderRadius: '2px',
            }
        } else if (position === 'double') {
            return {
                width: '12px',
                borderBottom: '2px solid #fff',
                borderTop: '2px solid #fff',
                height: '8px',
                position: 'relative',
                ':after': {
                    content: '""',
                    position: 'absolute',
                    top: '1px',
                    left: '-3px',
                    width: '18px',
                    height: '2px',
                    backgroundColor: '#fff',
                    transform: 'rotate(0.15turn)',
                },
            }
        } else if (position === 'express') {
            return {
                width: '12px',
                borderBottom: '2px solid #fff',
                position: 'relative',
                ':after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '12px',
                    height: '2px',
                    backgroundColor: '#fff',
                    transform: 'rotate(0.15turn)',
                },
            }
        } else if (position === 'cigar') {
            return {
                width: '12px',
                height: '12px',
                position: 'relative',
                ':after': {
                    content: '""',
                    position: 'absolute',
                    top: '7px',
                    left: '0px',
                    width: '10px',
                    height: '4px',
                    backgroundColor: '#fff',
                    transform: 'rotate(-0.15turn)',
                    borderBottomLeftRadius: '2px',
                    borderTopLeftRadius: '2px',
                },
                ':before': {
                    content: '""',
                    position: 'absolute',
                    top: '0px',
                    left: '8px',
                    width: '4px',
                    height: '4px',
                    backgroundColor: '#fff',
                    transform: 'rotate(-0.15turn)',
                    borderBottomRightRadius: '2px',
                    borderTopRightRadius: '2px',
                },
            } as SxProps<Theme>
        } else if (position === 'perfume') {
            return {
                width: '12px',
                height: '12px',
                position: 'relative',
                ':after': {
                    content: '""',
                    position: 'absolute',
                    top: '4px',
                    left: '0px',
                    width: '12px',
                    height: '8px',
                    backgroundColor: '#fff',
                    borderBottomLeftRadius: '2px',
                    borderBottomRightRadius: '2px',
                },
                ':before': {
                    content: '""',
                    position: 'absolute',
                    top: '0px',
                    left: '2px',
                    width: '8px',
                    height: '3px',
                    backgroundColor: '#fff',
                    borderTopLeftRadius: '2px',
                    borderTopRightRadius: '2px',
                },
            } as SxProps<Theme>
        } else if (position === 'tea') {
            return {
                width: '12px',
                height: '12px',
                position: 'relative',
                ':after': {
                    content: '""',
                    position: 'absolute',
                    top: '0px',
                    left: '2px',
                    width: '8px',
                    height: '6px',
                    backgroundColor: '#fff',
                    borderRadius: '2px',
                },
                ':before': {
                    content: '""',
                    position: 'absolute',
                    top: '0px',
                    left: '5px',
                    width: '2px',
                    height: '12px',
                    backgroundColor: '#fff',
                    borderRadius: '2px',
                },
            } as SxProps<Theme>
        }
    }

    return (
        <Box
            sx={{
                position: 'absolute',
                width: `${end}px`,
                top: `${top}px`,
                borderTopLeftRadius: !free && reservation.startCrossMinutes > 0 ? 0 : '8px',
                borderTopRightRadius: '8px',
                borderBottomLeftRadius: '8px',
                borderBottomRightRadius: !free && reservation.endCrossMinutes > 0 ? 0 : '8px',
                background: currentColor,
                border: '1px solid #fff',
                height: `${itemHeight}px`,
                left: `${start}px`,
                boxSizing: 'border-box',
                zIndex: 2,
                backgroundImage:
                    reservation.fon === 2
                        ? `url("data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><foreignObject width=%22100px%22 height=%22100px%22><div xmlns=%22http://www.w3.org/1999/xhtml%22 style=%22color:transparent;text-shadow: 0 0 ${currentEmojiColor};font-size:70px%22>💩</div></foreignObject></svg>")`
                        : reservation.fon === 1
                        ? `url("data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><foreignObject width=%22100px%22 height=%22100px%22><div xmlns=%22http://www.w3.org/1999/xhtml%22 style=%22color:transparent;text-shadow: 0 0 ${currentEmojiColor};font-size:70px%22>💋</div></foreignObject></svg>")`
                        : `radial-gradient(${currentDottedColor} 20%, transparent 20%), radial-gradient(${currentDottedColor} 20%, transparent 20%)`,
                backgroundSize: !reservation.fon ? '10px 10px' : '14px 14px',
                backgroundPosition: '0 0, 5px 5px',
            }}
            onClick={handleClick}
        >
            {isChairVisible &&
                reservation.position &&
                reservation.position < reservation.start_table + reservation.guests - 1 &&
                reservation.position >= reservation.start_table && (
                    <Box
                        sx={{
                            position: 'absolute',
                            left: '8px',
                            top: '100%',
                            background: currentColor,
                            width: 'calc( 100% - 16px )',
                            height: '6px',
                        }}
                    ></Box>
                )}
            {isChairVisible &&
                reservation.position &&
                reservation.position < reservation.start_table + reservation.guests &&
                reservation.position > reservation.start_table && (
                    <Box
                        sx={{
                            position: 'absolute',
                            left: '8px',
                            bottom: '100%',
                            background: currentColor,
                            width: 'calc( 100% - 16px )',
                            height: '5px',
                        }}
                    ></Box>
                )}
            {!!reservation.crossDelay && reservation.crossDelay > 0 && (
                <Box
                    sx={{
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        height: `100%`,
                        width: `${crossWidth}px`,
                        borderRadius: 2,
                        background: `linear-gradient(45deg, #f00 10%, transparent 10%, transparent 50%, #f00 50%, #f00 60%, transparent 60%, transparent)`,
                        zIndex: 2,
                        backgroundSize: '10px 10px',
                    }}
                ></Box>
            )}
            {!free &&
                (!reservation.cid || reservation.cid === '0') &&
                (reservation.position === reservation.start_table || !isChairVisible) &&
                reservationStatus !== 'init' &&
                reservationStatus !== 'late' &&
                reservationStatus !== 'delete' && (
                    <Box
                        sx={{
                            color: '#fff',
                            zIndex: 2,
                            position: 'absolute',
                            left:
                                reservationStatus === 'close'
                                    ? 'auto'
                                    : statusPosition < nameSize
                                    ? `${nameSize}px`
                                    : end - statusPosition < rightPositionStatus
                                    ? 'auto'
                                    : `${statusPosition}px`,
                            right:
                                reservationStatus === 'close'
                                    ? '0px'
                                    : end - statusPosition < rightPositionStatus
                                    ? `0px`
                                    : 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            height: `${itemHeight}px`,
                            alignItems: 'center',
                            justifyContent: 'center',
                            pr: 1,
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                gap: 1,
                            }}
                        >
                            {(reservationStatus === 'active' || reservationStatus === 'delay') && (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        width: '100px',
                                    }}
                                >
                                    <Typography>{currentTableTime || '--:--'}</Typography>
                                    <TableBarIcon fontSize="small" />
                                </Box>
                            )}

                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 1,
                                    minWidth:
                                        reservationStatus === 'active' || reservationStatus === 'delay'
                                            ? '100px'
                                            : undefined,
                                    justifyContent: 'space-between',
                                }}
                            >
                                {(reservationStatus === 'active' || reservationStatus === 'delay') && (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'flex-start',
                                        }}
                                    >
                                        <AirIcon fontSize="small" />
                                        <Typography>{currentHookahTime || '--:--'}</Typography>
                                    </Box>
                                )}

                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        gap: 1,
                                    }}
                                >
                                    {filterHookah.map((h, i) => (
                                        <Box key={i} sx={getScheme(h.position)}></Box>
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                )}

            {reservation.startCrossMinutes > 0 && (
                <Box
                    sx={{
                        position: 'absolute',
                        left: `-${dangerStart}px`,
                        top: 0,
                        height: `calc(50% - 2px)`,
                        width: `${dangerStart}px`,
                        borderTopLeftRadius: '8px',
                        borderBottomLeftRadius: '8px',
                        background: `linear-gradient(45deg, #f00 10%, ${currentColor} 10%, ${currentColor} 50%, #f00 50%, #f00 60%, ${currentColor} 60%, ${currentColor})`,
                        zIndex: 1,
                        backgroundSize: '10px 10px',
                    }}
                ></Box>
            )}

            {reservation.endCrossMinutes > 0 && (
                <Box
                    sx={{
                        position: 'absolute',
                        right: `-${dangerEnd - 2}px`,
                        bottom: 0,
                        height: `calc(50% - 2px)`,
                        width: `${dangerEnd}px`,
                        borderTopRightRadius: '8px',
                        borderBottomRightRadius: '8px',
                        background: `linear-gradient(45deg, #f00 10%, ${currentColor} 10%, ${currentColor} 50%, #f00 50%, #f00 60%, ${currentColor} 60%, ${currentColor})`,
                        zIndex: 1,
                        backgroundSize: '10px 10px',
                    }}
                ></Box>
            )}

            <Typography
                variant="body1"
                sx={{
                    color: highlightOnline ? '#46152F' : '#FFF',
                    lineHeight: `${itemHeight}px`,
                    pl: reservation.pid !== '0' ? '30px' : '8px',
                    position: 'relative',
                    left: 0,
                    zIndex: 2,
                    display: 'block',
                    maxHeight: '100%',
                    overflow: 'hidden',
                }}
            >
                {online && '◈ '}
                {reservation.name}
            </Typography>

            {reservation.cid && reservation.cid !== '0' && (
                <>
                    <Box
                        sx={{
                            position: 'absolute',
                            right:
                                tableIndex[reservation.tid] === tableIndex[reservation.ctid]
                                    ? '-6px'
                                    : reservation.endCrossMinutes > 0
                                    ? `-${dangerEnd}px`
                                    : 0,
                            bottom: 0,
                            height: reservation.endCrossMinutes > 0 ? `calc(50% - 2px)` : `100%`,
                            width: `40px`,
                            borderTopRightRadius: '8px',
                            borderBottomRightRadius: '8px',
                            background:
                                tableIndex[reservation.tid] === tableIndex[reservation.ctid]
                                    ? currentColor
                                    : `linear-gradient(90deg in oklab, transparent, #D50000)`,
                            zIndex: 1,
                            backgroundSize: '40px 40px',
                        }}
                    ></Box>
                    {tableIndex[reservation.tid] !== tableIndex[reservation.ctid] && (
                        <Box
                            sx={{
                                position: 'absolute',
                                right: reservation.endCrossMinutes > 0 ? `-${dangerEnd + 2}px` : '-3px',
                                bottom: 'calc( 50% - 4px )',
                                height: '8px',
                                width: `8px`,
                                borderRadius: '100%',
                                background: '#D50000',
                                zIndex: 1,
                            }}
                        ></Box>
                    )}
                </>
            )}

            {reservation.pid !== '0' && (
                <>
                    <Box
                        sx={{
                            position: 'absolute',
                            left:
                                tableIndex[reservation.tid] === tableIndex[reservation.ptid]
                                    ? '-6px'
                                    : reservation.startCrossMinutes > 0
                                    ? `-${dangerStart + 6}px`
                                    : 0,
                            top: reservation.startCrossMinutes > 0 ? '-4px' : 0,
                            height: reservation.startCrossMinutes > 0 ? `calc(50% + 6px)` : `100%`,
                            width: `40px`,
                            borderTopLeftRadius: '8px',
                            borderBottomLeftRadius: '8px',
                            background:
                                tableIndex[reservation.tid] === tableIndex[reservation.ptid]
                                    ? currentColor
                                    : `linear-gradient(90deg in oklab, #D50000, transparent)`,
                            zIndex: 1,
                            backgroundSize: '40px 40px',
                            borderTop: reservation.startCrossMinutes > 0 ? '4px solid #fff' : undefined,
                            borderLeft: reservation.startCrossMinutes > 0 ? '4px solid #fff' : undefined,
                            borderBottom: reservation.startCrossMinutes > 0 ? '4px solid #fff' : undefined,
                        }}
                    ></Box>
                    <Box
                        sx={{
                            position: 'absolute',
                            left: reservation.startCrossMinutes > 0 ? `-${dangerStart + 6}px` : '-3px',
                            bottom: 'calc( 50% - 4px )',
                            height: '8px',
                            width: `8px`,
                            borderRadius: '100%',
                            background: '#D50000',
                            zIndex: 1,
                        }}
                    ></Box>
                </>
            )}
            {reservation.pid !== '0' &&
                tableIndex[reservation.tid] !== undefined &&
                tableIndex[reservation.ptid] !== undefined &&
                tableIndex[reservation.tid] > tableIndex[reservation.ptid] && (
                    <Box
                        sx={{
                            position: 'absolute',
                            left: reservation.startCrossMinutes > 0 ? `-${dangerStart + 9}px` : '-2px',
                            bottom: `${bottomPosition}px`,
                            width: '2px',
                            zIndex: 4,
                            background: `#D50000`,
                            height: `${heightReplaceDown}px`,
                        }}
                    ></Box>
                )}

            {reservation.cid &&
                reservation.cid !== '0' &&
                tableIndex[reservation.tid] !== undefined &&
                tableIndex[reservation.ctid] !== undefined &&
                tableIndex[reservation.tid] > tableIndex[reservation.ctid] && (
                    <Box
                        sx={{
                            position: 'absolute',
                            right: reservation.endCrossMinutes > 0 ? `-${dangerEnd}px` : '-2px',
                            bottom: `${bottomPosition}px`,
                            width: '2px',
                            zIndex: 4,
                            background: `#D50000`,
                            height: `${heightReplaceUp}px`,
                        }}
                    ></Box>
                )}
        </Box>
    )
}
